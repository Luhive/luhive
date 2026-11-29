import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Reads the public web pages a visitor mentions in their matchmaker prompt
 * ("I am the founder of luhive.com"), so matching can use what the site says
 * and not just the name.
 *
 * This fetches URLs typed by users from our server, so it is deliberately
 * narrow: http(s) on the default ports only, public addresses only (checked on
 * every redirect hop), a short timeout, a size cap, HTML or plain text only.
 * What comes back is untrusted text; callers pass it to the model as data.
 */

export type SiteContext = { url: string; text: string };

const MAX_SITES = 2;
const TIMEOUT_MS = 4000;
const MAX_REDIRECTS = 3;
const MAX_BYTES = 400_000;
const MAX_TEXT = 1800;

/** `https://x.com/a`, `www.x.com` or a bare `x.com`; not the domain of an email address. */
const URL_PATTERN =
	/(?<![@\w.-])(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>"')\]]*)?/gi;

export function findUrls(text: string): string[] {
	const urls: string[] = [];
	for (const raw of text.match(URL_PATTERN) ?? []) {
		const candidate = raw.replace(/[.,;:!?]+$/, "");
		try {
			const url = new URL(
				/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`,
			);
			if (!urls.includes(url.href)) urls.push(url.href);
		} catch {
			// Not a URL after all.
		}
		if (urls.length === MAX_SITES) break;
	}
	return urls;
}

function isPublicAddress(address: string): boolean {
	const family = isIP(address);
	if (family === 4) {
		const [a, b] = address.split(".").map(Number);
		if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
		if (a === 169 && b === 254) return false;
		if (a === 172 && b >= 16 && b <= 31) return false;
		if (a === 192 && b === 168) return false;
		if (a === 100 && b >= 64 && b <= 127) return false;
		return true;
	}
	if (family === 6) {
		const value = address.toLowerCase();
		if (value === "::" || value === "::1") return false;
		if (value.startsWith("::ffff:")) return isPublicAddress(value.slice(7));
		// Unique local (fc00::/7), link-local (fe80::/10), multicast (ff00::/8).
		return !/^(f[cd]|fe[89ab]|ff)/.test(value);
	}
	return false;
}

async function isAllowed(url: URL): Promise<boolean> {
	if (url.protocol !== "http:" && url.protocol !== "https:") return false;
	if (url.port || url.username || url.password) return false;

	const host = url.hostname.replace(/^\[|\]$/g, "");
	if (isIP(host)) return isPublicAddress(host);
	if (!host.includes(".") || /\.(local|localhost|internal|lan|home)$/i.test(host)) {
		return false;
	}
	try {
		const addresses = await lookup(host, { all: true });
		return (
			addresses.length > 0 &&
			addresses.every((entry) => isPublicAddress(entry.address))
		);
	} catch {
		return false;
	}
}

async function readCapped(response: Response): Promise<string> {
	const reader = response.body?.getReader();
	if (!reader) return "";
	const chunks: Uint8Array[] = [];
	let size = 0;
	while (size < MAX_BYTES) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		size += value.byteLength;
	}
	await reader.cancel().catch(() => {});
	return new TextDecoder().decode(Buffer.concat(chunks).subarray(0, MAX_BYTES));
}

function codePoint(code: number): string {
	return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
}

function decodeEntities(text: string): string {
	return text
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/gi, "&")
		.replace(/&lt;/gi, "<")
		.replace(/&gt;/gi, ">")
		.replace(/&quot;/gi, '"')
		.replace(/&#0?39;|&apos;/gi, "'")
		.replace(/&#x([0-9a-f]+);/gi, (_, code: string) => codePoint(parseInt(code, 16)))
		.replace(/&#(\d+);/g, (_, code: string) => codePoint(Number(code)));
}

function attribute(html: string, pattern: RegExp): string {
	const tag = html.match(pattern)?.[0] ?? "";
	return tag.match(/content\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
}

/** Title, description and visible text of a page, trimmed to what a prompt can carry. */
function readableText(html: string): string {
	const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
	const description =
		attribute(html, /<meta[^>]+name\s*=\s*["']description["'][^>]*>/i) ||
		attribute(html, /<meta[^>]+property\s*=\s*["']og:description["'][^>]*>/i);
	const body = html
		.replace(/<(script|style|noscript|svg|template|head)[\s\S]*?<\/\1>/gi, " ")
		.replace(/<!--[\s\S]*?-->/g, " ")
		.replace(/<[^>]+>/g, " ");

	return decodeEntities([title, description, body].join("\n"))
		.replace(/[ \t\r\f\v]+/g, " ")
		.replace(/\s*\n\s*/g, "\n")
		.trim()
		.slice(0, MAX_TEXT);
}

async function readSite(start: string): Promise<SiteContext | null> {
	let url = new URL(start);
	const signal = AbortSignal.timeout(TIMEOUT_MS);

	for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
		if (!(await isAllowed(url))) return null;
		const response = await fetch(url, {
			redirect: "manual",
			signal,
			headers: {
				"User-Agent": "LuhiveBot/1.0 (+https://luhive.com)",
				Accept: "text/html,text/plain;q=0.9",
			},
		});

		if (response.status >= 300 && response.status < 400) {
			const location = response.headers.get("location");
			if (!location) return null;
			url = new URL(location, url);
			continue;
		}
		if (!response.ok) return null;
		if (!/^text\/(html|plain)/i.test(response.headers.get("content-type") ?? "")) {
			return null;
		}
		const text = readableText(await readCapped(response));
		return text.length >= 40 ? { url: url.href, text } : null;
	}
	return null;
}

/** Up to two pages mentioned in `prompt`. A page that cannot be read is skipped. */
export async function readMentionedSites(prompt: string): Promise<SiteContext[]> {
	const results = await Promise.all(
		findUrls(prompt).map((url) => readSite(url).catch(() => null)),
	);
	return results.filter((site): site is SiteContext => site !== null);
}

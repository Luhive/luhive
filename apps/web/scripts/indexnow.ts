/**
 * Tells Bing and the other IndexNow search engines about every page in a site's sitemap.
 *   pnpm indexnow ase.luhive.com            shows the addresses
 *   pnpm indexnow ase.luhive.com --submit   sends them
 */
import { submitToIndexNow } from "../app/shared/lib/seo/indexnow";

const [hostname, flag] = process.argv.slice(2);
if (!hostname || !/^([a-z0-9-]+\.)*luhive\.com$/.test(hostname) || (flag && flag !== "--submit"))
  throw new Error("Usage: pnpm indexnow <name>.luhive.com [--submit]");

const origin = `https://${hostname}`;
const home = await fetch(`${origin}/`);
if (!home.ok) throw new Error(`${origin} answered ${home.status}.`);
if (home.headers.get("X-Robots-Tag")?.includes("noindex"))
  throw new Error(`${hostname} is a draft, hidden from search engines.`);

const sitemap = await fetch(`${origin}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`The sitemap answered ${sitemap.status}.`);
const urlList = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(([, url]) => url.replaceAll("&amp;", "&"))
  .filter((url) => new URL(url).hostname === hostname);
if (urlList.length === 0) throw new Error(`The sitemap has no pages of ${hostname}.`);
console.log(urlList.join("\n"));

if (flag === "--submit") {
  const status = await submitToIndexNow(hostname, urlList);
  console.log(`Sent ${urlList.length} pages. IndexNow answered ${status}.`);
}

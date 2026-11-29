/**
 * The two model calls the directory matchmaker needs: embeddings and one
 * structured chat completion. Plain `fetch`, no SDK.
 *
 * Azure OpenAI is used when `AZURE_OPENAI_ENDPOINT` is set:
 *   AZURE_OPENAI_ENDPOINT              https://<resource>.openai.azure.com
 *   AZURE_OPENAI_API_KEY
 *   AZURE_OPENAI_EMBEDDING_DEPLOYMENT  a text-embedding-3 deployment
 *   AZURE_OPENAI_CHAT_DEPLOYMENT       a chat deployment with structured outputs
 *   AZURE_OPENAI_API_VERSION           optional, defaults below
 *
 * Otherwise the OpenAI API, with `OPENAI_API_KEY`, `OPENAI_EMBEDDING_MODEL`
 * (default text-embedding-3-small) and `OPENAI_CHAT_MODEL`.
 *
 * Also imported by `scripts/directory-embed.ts`, so it reads `process.env` at
 * call time and nothing else from the app.
 */

/** Must match `directory.embeddings.embedding` (migration 0019). */
export const EMBEDDING_DIMENSIONS = 1024;

const DEFAULT_AZURE_API_VERSION = "2024-10-21";
const TIMEOUT_MS = 30_000;

type Target = { url: string; headers: Record<string, string>; model?: string };

function env(name: string): string {
	return (process.env[name] ?? "").trim();
}

function target(kind: "embeddings" | "chat"): Target | null {
	const endpoint = env("AZURE_OPENAI_ENDPOINT").replace(/\/+$/, "");
	if (endpoint) {
		const key = env("AZURE_OPENAI_API_KEY");
		const deployment = env(
			kind === "embeddings"
				? "AZURE_OPENAI_EMBEDDING_DEPLOYMENT"
				: "AZURE_OPENAI_CHAT_DEPLOYMENT",
		);
		if (!key || !deployment) return null;
		const version = env("AZURE_OPENAI_API_VERSION") || DEFAULT_AZURE_API_VERSION;
		const path = kind === "embeddings" ? "embeddings" : "chat/completions";
		return {
			url: `${endpoint}/openai/deployments/${encodeURIComponent(deployment)}/${path}?api-version=${version}`,
			headers: { "api-key": key },
		};
	}

	const key = env("OPENAI_API_KEY");
	const model =
		kind === "embeddings"
			? env("OPENAI_EMBEDDING_MODEL") || "text-embedding-3-small"
			: env("OPENAI_CHAT_MODEL");
	if (!key || !model) return null;
	return {
		url: `https://api.openai.com/v1/${kind === "embeddings" ? "embeddings" : "chat/completions"}`,
		headers: { Authorization: `Bearer ${key}` },
		model,
	};
}

/** False until the keys above are set; callers fall back instead of failing. */
export function isDirectoryAiConfigured(): boolean {
	return target("embeddings") !== null && target("chat") !== null;
}

async function post(
	to: Target,
	body: Record<string, unknown>,
): Promise<unknown> {
	const response = await fetch(to.url, {
		method: "POST",
		headers: { "Content-Type": "application/json", ...to.headers },
		body: JSON.stringify(to.model ? { model: to.model, ...body } : body),
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	if (!response.ok) {
		const detail = (await response.text()).slice(0, 300);
		throw new Error(`Model request failed (${response.status}): ${detail}`);
	}
	return response.json();
}

/** One vector per input, in order. Keep batches at 100 inputs or fewer. */
export async function embed(inputs: string[]): Promise<number[][]> {
	const to = target("embeddings");
	if (!to) throw new Error("Embedding model is not configured.");

	const result = (await post(to, {
		input: inputs,
		dimensions: EMBEDDING_DIMENSIONS,
	})) as { data: { index: number; embedding: number[] }[] };

	const vectors = [...result.data]
		.sort((a, b) => a.index - b.index)
		.map((item) => item.embedding);
	if (
		vectors.length !== inputs.length ||
		vectors.some((vector) => vector.length !== EMBEDDING_DIMENSIONS)
	) {
		throw new Error("Embedding response has the wrong shape.");
	}
	return vectors;
}

/** A chat completion constrained to `schema`. Returns the parsed JSON. */
export async function completeJson(input: {
	system: string;
	user: string;
	schemaName: string;
	schema: Record<string, unknown>;
}): Promise<unknown> {
	const to = target("chat");
	if (!to) throw new Error("Chat model is not configured.");

	const result = (await post(to, {
		messages: [
			{ role: "system", content: input.system },
			{ role: "user", content: input.user },
		],
		response_format: {
			type: "json_schema",
			json_schema: { name: input.schemaName, strict: true, schema: input.schema },
		},
	})) as { choices?: { message?: { content?: string | null } }[] };

	const content = result.choices?.[0]?.message?.content;
	if (!content) throw new Error("Chat response was empty.");
	return JSON.parse(content);
}

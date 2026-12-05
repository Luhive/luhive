import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/**
 * The `directory` Postgres schema (packages/db/migrations/0019_directory.sql).
 *
 * Only the service role holds grants on it, and RLS is on with no policies, so
 * these calls must stay on the server and every caller passes a `userId` it has
 * already verified from the session.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function directory() {
	// The generated Database type covers `public` only until codegen runs
	// against production with the new schema, so this client is untyped.
	const client = createServiceRoleClient() as unknown as SupabaseClient;
	return client.schema("directory");
}

/** Matchmaker prompts the user stored in the last 24 hours. The run limit is counted from this. */
export async function countRecentIntents(userId: string): Promise<number> {
	const since = new Date(Date.now() - DAY_MS).toISOString();
	const { count, error } = await directory()
		.from("intents")
		.select("id", { count: "exact", head: true })
		.eq("user_id", userId)
		.gt("created_at", since);

	if (error) throw new Error(`directory.intents count failed: ${error.message}`);
	return count ?? 0;
}

/** Stores one matchmaker run: the prompt and every slug it returned. */
export async function recordIntent(input: {
	listing: string;
	userId: string;
	prompt: string;
	matchedSlugs: string[];
}): Promise<void> {
	const { error } = await directory().from("intents").insert({
		listing: input.listing,
		user_id: input.userId,
		prompt: input.prompt,
		matched_slugs: input.matchedSlugs,
	});
	if (error) throw new Error(`directory.intents insert failed: ${error.message}`);
}

/** PostgREST's code for "no function with these argument names". */
const FUNCTION_NOT_FOUND = "PGRST202";
/** The most rows `directory.match_entries` returns, whatever limit is asked for. */
const MATCH_ENTRIES_MAX = 100;
let warnedNoTypeFilter = false;

/**
 * Slugs of the entries closest to a prompt embedding, best first. With `types`,
 * only entries of those types are searched (migration 0022).
 *
 * A database that does not have 0022 yet has no `p_types` argument. The search
 * then runs unfiltered at the function's maximum, and the caller, which always
 * checks the type itself, keeps what qualifies.
 */
export async function matchEntries(input: {
	listing: string;
	embedding: number[];
	limit: number;
	types?: string[];
}): Promise<string[]> {
	const base = {
		p_listing: input.listing,
		p_query: JSON.stringify(input.embedding),
	};
	const filtered = input.types !== undefined && input.types.length > 0;

	let { data, error } = await directory().rpc(
		"match_entries",
		filtered
			? { ...base, p_limit: input.limit, p_types: input.types }
			: { ...base, p_limit: input.limit },
	);
	if (error && filtered && error.code === FUNCTION_NOT_FOUND) {
		if (!warnedNoTypeFilter) {
			warnedNoTypeFilter = true;
			console.warn(
				"directory.match_entries has no p_types argument (migration 0022 not applied); filtering by type in the app.",
			);
		}
		({ data, error } = await directory().rpc("match_entries", {
			...base,
			p_limit: MATCH_ENTRIES_MAX,
		}));
	}
	if (error) throw new Error(`directory.match_entries failed: ${error.message}`);
	return ((data ?? []) as { entry_slug: string }[]).map((row) => row.entry_slug);
}

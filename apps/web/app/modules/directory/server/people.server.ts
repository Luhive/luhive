import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import type { DirectoryPerson } from "~/modules/directory/model/directory.types";

/**
 * The people of a directory listing, read from `directory.entries` (migration
 * 0021) with the service role and kept in memory for a few minutes. They are in
 * the database, not the repository, so the list is never published with the
 * code. Hidden rows are never imported, so nothing downstream can see them.
 */

export type DirectoryListing = "inmerge-2026";

const TTL_MS = 10 * 60 * 1000;
/** PostgREST returns at most 1,000 rows per request. */
const PAGE = 1000;

type Cached = { people: DirectoryPerson[]; loadedAt: number };

const cache = new Map<DirectoryListing, Cached>();
const loading = new Map<DirectoryListing, Promise<DirectoryPerson[]>>();

async function load(listing: DirectoryListing): Promise<DirectoryPerson[]> {
	// The generated Database type covers `public` only, so this client is untyped.
	const client = (createServiceRoleClient() as unknown as SupabaseClient).schema(
		"directory",
	);
	const people: DirectoryPerson[] = [];
	for (let from = 0; ; from += PAGE) {
		const { data, error } = await client
			.from("entries")
			.select("data")
			.eq("listing", listing)
			.order("position", { ascending: true })
			.range(from, from + PAGE - 1);
		if (error) throw new Error(`directory.entries read failed: ${error.message}`);
		for (const row of data ?? []) people.push(row.data as DirectoryPerson);
		if ((data?.length ?? 0) < PAGE) break;
	}
	return people;
}

/**
 * Visible people in the default order. The same array is returned until the
 * cache refreshes, so callers may key their own derived data on it. If a
 * refresh fails, the last good list keeps being served.
 */
export async function listDirectoryPeople(
	listing: DirectoryListing,
): Promise<DirectoryPerson[]> {
	const cached = cache.get(listing);
	if (cached && Date.now() - cached.loadedAt < TTL_MS) return cached.people;

	let pending = loading.get(listing);
	if (!pending) {
		pending = load(listing)
			.then((people) => {
				// An empty read is never cached: it means the listing is not imported
				// yet (or the read went wrong), and the next request should try again.
				if (people.length === 0) return cached?.people ?? people;
				cache.set(listing, { people, loadedAt: Date.now() });
				return people;
			})
			.finally(() => loading.delete(listing));
		loading.set(listing, pending);
	}

	try {
		return await pending;
	} catch (error) {
		if (cached) {
			console.error("[directory] refresh failed, serving the last list", error);
			return cached.people;
		}
		throw error;
	}
}

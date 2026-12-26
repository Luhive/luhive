import type { SupabaseClient } from "@supabase/supabase-js";
import type { SitemapCommunity, SitemapEvent } from "~/modules/hub/model/luhive-sitemap";
import type { Database } from "~/shared/models/database.types";

/** PostgREST's default max-rows. */
const PAGE_SIZE = 1000;

type Page<Row> = PromiseLike<{ data: Row[] | null; error: { message: string } | null }>;

/** Throws when a read fails, so a crawler never takes a short list for the full one. */
async function readAllRows<Row>(readPage: (from: number, to: number) => Page<Row>) {
  const rows: Row[] = [];
  while (true) {
    const { data, error } = await readPage(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

/** The communities the hub shows. */
export async function listSitemapCommunities(
  supabase: SupabaseClient<Database>,
): Promise<SitemapCommunity[]> {
  const rows = await readAllRows((from, to) =>
    supabase
      .from("communities")
      .select("id, slug, updated_at")
      .eq("is_show", true)
      .order("id")
      .range(from, to),
  );
  return rows.map(({ id, slug, updated_at }) => ({ id, slug, updatedAt: updated_at }));
}

export async function listPublishedEvents(
  supabase: SupabaseClient<Database>,
): Promise<SitemapEvent[]> {
  const rows = await readAllRows((from, to) =>
    supabase
      .from("events")
      .select("id, slug, community_id, updated_at")
      .eq("status", "published")
      .order("id")
      .range(from, to),
  );
  return rows.map((event) => ({
    slugOrId: event.slug || event.id,
    communityId: event.community_id,
    updatedAt: event.updated_at,
  }));
}

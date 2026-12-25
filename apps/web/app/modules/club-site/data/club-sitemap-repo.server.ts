import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClubSitemapEntry } from "~/modules/club-site/model/club-sitemap";
import type { Database } from "~/shared/models/database.types";

const MAX_ENTRIES = 1000;

/** Only the club's own events: a co-hosted one belongs to its host's address. */
export async function listSitemapEvents(
  supabase: SupabaseClient<Database>,
  communityId: string,
): Promise<ClubSitemapEntry[]> {
  const { data, error } = await supabase
    .from("events")
    .select("id, slug, updated_at")
    .eq("community_id", communityId)
    .eq("status", "published")
    .order("start_time", { ascending: false })
    .limit(MAX_ENTRIES);
  if (error) throw new Error(error.message);
  return data.map((event) => ({ slugOrId: event.slug || event.id, updatedAt: event.updated_at }));
}

export async function listSitemapAnnouncements(
  supabase: SupabaseClient<Database>,
  communityId: string,
): Promise<ClubSitemapEntry[]> {
  const { data, error } = await supabase
    .from("community_announcements")
    .select("id, updated_at")
    .eq("community_id", communityId)
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(MAX_ENTRIES);
  if (error) throw new Error(error.message);
  return data.map(({ id, updated_at }) => ({ slugOrId: id, updatedAt: updated_at }));
}

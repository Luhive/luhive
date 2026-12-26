import type { SupabaseClient } from "@supabase/supabase-js";
import type { RecapNextEvent } from "~/modules/recaps/model/recap.types";
import type { Database } from "~/shared/models/database.types";

/** The community's next event that has not started. Null too when it cannot be read. */
export async function findNextCommunityEvent(
  supabase: SupabaseClient<Database>,
  communitySlug: string,
): Promise<RecapNextEvent | null> {
  const { data, error } = await supabase
    .from("hub_events")
    .select("slug, title")
    .eq("community_slug", communitySlug)
    .gte("start_time", new Date().toISOString())
    .order("start_time", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) console.error("Error fetching a community's next event:", error);
  return data?.slug && data.title ? { slug: data.slug, title: data.title } : null;
}

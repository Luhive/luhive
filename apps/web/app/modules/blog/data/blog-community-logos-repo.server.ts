import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlogCommunityLogos } from "~/modules/blog/model/blog.types";
import type { Database } from "~/shared/models/database.types";

export async function findCommunityLogos(
  supabase: SupabaseClient<Database>,
  communitySlugs: string[],
): Promise<BlogCommunityLogos> {
  if (communitySlugs.length === 0) return {};

  const { data, error } = await supabase
    .from("communities")
    .select("slug, logo_url")
    .in("slug", [...new Set(communitySlugs)]);
  if (error) console.error("Error fetching the logos of communities:", error);
  return Object.fromEntries(
    (data ?? []).flatMap(({ slug, logo_url }) => (logo_url ? [[slug, logo_url]] : [])),
  );
}

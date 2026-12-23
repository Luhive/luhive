import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClubSite, ClubSiteStatus } from "~/modules/club-site/model/club-site.types";
import type { Database } from "~/shared/models/database.types";

/** Throws when the lookup itself fails, so callers can tell that apart from "no such site". */
export async function findClubSite(
  serviceClient: SupabaseClient<Database>,
  hostname: string,
): Promise<ClubSite | null> {
  const { data: site, error: siteError } = await serviceClient
    .from("club_sites")
    .select("community_id, hostname, status")
    .eq("hostname", hostname)
    .maybeSingle();
  if (siteError) throw new Error(siteError.message);
  if (!site) return null;

  const { data: community, error: communityError } = await serviceClient
    .from("communities")
    .select("slug")
    .eq("id", site.community_id)
    .maybeSingle();
  if (communityError) throw new Error(communityError.message);
  if (!community) return null;

  return {
    communityId: site.community_id,
    communitySlug: community.slug,
    hostname: site.hostname,
    // A check constraint in the database allows only these values.
    status: site.status as ClubSiteStatus,
  };
}

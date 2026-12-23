import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClubSite, ClubSiteStatus } from "~/modules/club-site/model/club-site.types";
import type { Database } from "~/shared/models/database.types";

type ClubSiteRow = {
  community_id: string;
  hostname: string;
  status: ClubSiteStatus;
};

type ClubSitesDatabase = {
  public: {
    Tables: {
      club_sites: {
        Row: ClubSiteRow;
        Insert: ClubSiteRow;
        Update: Partial<ClubSiteRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

// The generated types gain this table once migration 0026 is in production.
function clubSites(serviceClient: SupabaseClient<Database>) {
  return (serviceClient as unknown as SupabaseClient<ClubSitesDatabase>).from("club_sites");
}

/** Throws when the lookup itself fails, so callers can tell that apart from "no such site". */
export async function findClubSite(
  serviceClient: SupabaseClient<Database>,
  hostname: string,
): Promise<ClubSite | null> {
  const { data: site, error: siteError } = await clubSites(serviceClient)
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
    status: site.status,
  };
}

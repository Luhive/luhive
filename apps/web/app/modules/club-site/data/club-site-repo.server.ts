import type { SupabaseClient } from "@supabase/supabase-js";
import { readClubSocialLinks, resolveClubContent } from "~/modules/club-site/model/club-content";
import type { ClubSite, ClubSiteStatus } from "~/modules/club-site/model/club-site.types";
import type { Database } from "~/shared/models/database.types";

/** Throws when the lookup itself fails, so callers can tell that apart from "no such site". */
export async function findClubSite(
  serviceClient: SupabaseClient<Database>,
  hostname: string,
): Promise<ClubSite | null> {
  const { data: site, error: siteError } = await serviceClient
    .from("club_sites")
    .select("community_id, hostname, status, content")
    .eq("hostname", hostname)
    .maybeSingle();
  if (siteError) throw new Error(siteError.message);
  if (!site) return null;

  const { data: community, error: communityError } = await serviceClient
    .from("communities")
    .select("slug, name, tagline, description, logo_url, social_links, created_by")
    .eq("id", site.community_id)
    .maybeSingle();
  if (communityError) throw new Error(communityError.message);
  if (!community) return null;

  const { content, problem } = resolveClubContent(site.content, community);
  if (problem) console.error("Invalid club site content:", hostname, problem);

  return {
    communityId: site.community_id,
    communitySlug: community.slug,
    communityName: community.name,
    communityOwnerId: community.created_by,
    logoUrl: community.logo_url || null,
    socialLinks: readClubSocialLinks(community.social_links),
    hostname: site.hostname,
    // A check constraint in the database allows only these values.
    status: site.status as ClubSiteStatus,
    content,
  };
}

/** The hostname the community is served from, or null when it is only on Luhive. */
export async function findClubHostname(
  serviceClient: SupabaseClient<Database>,
  communityId: string,
): Promise<string | null> {
  const { data, error } = await serviceClient
    .from("club_sites")
    .select("hostname")
    .eq("community_id", communityId)
    .neq("status", "off")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.hostname ?? null;
}

/** Also finds a site that is turned off: the caller decides by its status. */
export async function findClubHostnameBySlug(
  serviceClient: SupabaseClient<Database>,
  communitySlug: string,
): Promise<string | null> {
  const { data, error } = await serviceClient
    .from("club_sites")
    .select("hostname, communities!inner(slug)")
    .eq("communities.slug", communitySlug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.hostname ?? null;
}

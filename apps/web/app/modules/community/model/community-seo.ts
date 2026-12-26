import type { Community } from "~/modules/community/model/community-types";
import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";

export function toCommunityUrl(slug: string) {
  return `${LUHIVE_ORIGIN}${Routes.community.detail(slug)}`;
}

/** Points to the community's own node, so machines see one organization on every page. */
export function toCommunityOrganizationId(slug: string) {
  return `${toCommunityUrl(slug)}#organization`;
}

type CommunityCounts = { memberCount: number; eventCount: number };

function formatCount(count: number, singular: string) {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

/** What the community says about itself, or else only what Luhive knows about it. */
export function describeCommunity(
  community: Pick<Community, "name" | "description">,
  { memberCount, eventCount }: CommunityCounts,
) {
  const ownDescription = community.description?.trim();
  if (ownDescription) return ownDescription;

  const facts = [
    ...(memberCount > 0 ? [formatCount(memberCount, "member")] : []),
    ...(eventCount > 0 ? [formatCount(eventCount, "event")] : []),
  ].join(" and ");
  return `${community.name} is a community on Luhive${facts && ` with ${facts}`}.`;
}

/** Invite links to WhatsApp and Discord groups do not say who the community is. */
const PROFILE_LINKS = ["website", "instagram", "linkedin"];

function listProfileUrls(socialLinks: Community["social_links"]) {
  if (!socialLinks || typeof socialLinks !== "object" || Array.isArray(socialLinks)) return [];
  return PROFILE_LINKS.map((name) => socialLinks[name]).filter(
    (link) => typeof link === "string" && /^https?:\/\//.test(link) && URL.canParse(link),
  );
}

/** Only what the community's page shows. */
export function buildCommunityNode(community: Community, description: string) {
  const { slug, name, tagline, logo_url: logoUrl, cover_url: coverUrl } = community;
  const profileUrls = listProfileUrls(community.social_links);
  return {
    "@type": "Organization",
    "@id": toCommunityOrganizationId(slug),
    name,
    url: toCommunityUrl(slug),
    description,
    ...(tagline?.trim() && { slogan: tagline.trim() }),
    ...(logoUrl && { logo: logoUrl }),
    ...(coverUrl && { image: coverUrl }),
    ...(profileUrls.length > 0 && { sameAs: profileUrls }),
  };
}

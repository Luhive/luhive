import {
  buildCommunityNode,
  describeCommunity,
  toCommunityUrl,
} from "~/modules/community/model/community-seo";
import { findCommunityInMatches, meta as communityMeta } from "~/modules/community/model/community-meta";
import type { CommunityHomeLoaderData } from "~/modules/community/server/community-home-loader.server";
import { summarize, toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

type HomeMetaArgs = {
  data?: Pick<CommunityHomeLoaderData, "memberCount" | "eventCount">;
  matches: Parameters<typeof findCommunityInMatches>[0];
};

/** Only for the community page itself: the pages below it must not get its canonical address. */
export function communityHomeMeta({ data, matches }: HomeMetaArgs) {
  const community = findCommunityInMatches(matches);
  if (!community || !data) return communityMeta({ data: { community } });

  const url = toCommunityUrl(community.slug);
  const title = `${community.name} - Luhive`;
  const fullDescription = describeCommunity(community, data);
  const description = summarize(fullDescription);
  const imageUrl = community.cover_url || community.logo_url;

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Luhive" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(imageUrl ? [{ property: "og:image", content: imageUrl }] : []),
    { name: "twitter:card", content: community.cover_url ? "summary_large_image" : "summary" },
    toStructuredDataTag(buildCommunityNode(community, fullDescription)),
  ];
}

/** The list itself is loaded in the browser, so this says what the page is about. */
export function communityEventsMeta({ matches }: Pick<HomeMetaArgs, "matches">) {
  const community = findCommunityInMatches(matches);
  if (!community) return communityMeta({});

  const url = `${toCommunityUrl(community.slug)}/events`;
  const title = `Events - ${community.name} - Luhive`;
  const description = `Upcoming and past events of ${community.name}.`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Luhive" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(community.logo_url ? [{ property: "og:image", content: community.logo_url }] : []),
  ];
}

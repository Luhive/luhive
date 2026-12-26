import dayjs from "dayjs";
import {
  toCommunityOrganizationId,
  toCommunityUrl,
} from "~/modules/community/model/community-seo";
import { buildEventNode } from "~/modules/events/model/event-structured-data";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";
import { Routes } from "~/shared/lib/routing/routes";
import { publicEventSlug } from "~/modules/events/utils/event-slug";
import { LUHIVE_ORIGIN, summarize, toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

export function meta({ data }: { data?: EventDetailLoaderData }) {
  if (!data) {
    return [
      { title: "Event Not Found" },
      { name: "description", content: "Event not found" },
    ];
  }

  // A co-hosted event also opens under each co-host. Its host's page is the one to list.
  const host = data.hostingCommunities.find(({ role }) => role === "host") ?? data.community;
  const canonicalUrl = `${LUHIVE_ORIGIN}${Routes.community.event(host.slug, publicEventSlug(data.event))}`;
  const tags = buildEventTags(data, canonicalUrl);
  const imageTag = tags.find((tag) => "property" in tag && tag.property === "og:image");
  const eventNode = buildEventNode({
    data,
    url: canonicalUrl,
    imageUrl: imageTag && "content" in imageTag ? imageTag.content : null,
    toOrganizerPage: ({ slug }) => ({
      "@id": toCommunityOrganizationId(slug),
      url: toCommunityUrl(slug),
    }),
  });
  return [...tags, toStructuredDataTag(eventNode)];
}

/** The event page's tags. Without `canonicalUrl` the page is listed at its own address. */
export function buildEventTags(data: EventDetailLoaderData, canonicalUrl?: string) {
  const { event, community, origin } = data;
  const listedUrl =
    canonicalUrl ??
    Routes.absolute(origin, Routes.community.event(community.slug, publicEventSlug(event)));
  const eventDate = dayjs(event.start_time).format("MMMM D, YYYY");

  // Custom branded OG image, generated on-demand. Immutable-cached, so append a
  // version derived from the event's last update to bust the cache on changes.
  const ogVersion = event.updated_at
    ? new Date(event.updated_at).getTime()
    : null;
  const imageUrl = `${Routes.absolute(
    origin,
    Routes.og.event(community.slug, publicEventSlug(event)),
  )}${ogVersion ? `?v=${ogVersion}` : ""}`;

  const communityName = community?.name ?? "Community";

  const metaTags: Array<
    | { title: string }
    | { name: string; content: string }
    | { property: string; content: string }
    | { tagName: string; rel: string; href: string }
  > = [
    { title: `${event.title} - ${communityName}` },
    {
      name: "description",
      content:
        summarize(event.description ?? "") ||
        `Join ${event.title} hosted by ${communityName} on ${eventDate}`,
    },
    { property: "og:title", content: `${event.title} - ${communityName}` },
    {
      property: "og:description",
      content: summarize(event.description ?? "") || `Join ${event.title}`,
    },
    { property: "og:type", content: "event" },
    { property: "og:url", content: listedUrl },
    { property: "og:site_name", content: "Luhive" },
  ];

  if (imageUrl) {
    metaTags.push(
      { property: "og:image", content: imageUrl },
      { property: "og:image:secure_url", content: imageUrl },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: `${event.title} - ${communityName}` }
    );
  }

  metaTags.push(
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: `${event.title} - ${communityName}` },
    {
      name: "twitter:description",
      content: summarize(event.description ?? "") || `Join ${event.title}`,
    }
  );

  if (imageUrl) {
    metaTags.push({ name: "twitter:image", content: imageUrl });
  }

  metaTags.push({ tagName: "link", rel: "canonical", href: listedUrl });

  return metaTags;
}

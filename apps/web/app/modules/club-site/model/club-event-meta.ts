import { CLUB_EVENTS_PATH } from "~/modules/club-site/model/club-site-paths";
import {
  findBrandInMatches,
  toClubOrigin,
  toClubTags,
} from "~/modules/club-site/model/club-seo";
import { toOrganizationId } from "~/modules/club-site/model/club-structured-data";
import { buildEventTags, meta as eventDetailMeta } from "~/modules/events/model/event-detail-meta";
import { meta as eventRegisterMeta } from "~/modules/events/model/event-register-meta";
import { buildEventNode } from "~/modules/events/model/event-structured-data";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";
import { publicEventSlug } from "~/modules/events/utils/event-slug";
import { Routes } from "~/shared/lib/routing/routes";
import { toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

type MetaMatch = { id: string; loaderData?: unknown; data?: unknown };
type MetaMatches = (MetaMatch | undefined)[];

/** The content of the first tag that is this property. */
function findProperty(tags: object[], property: string): string | null {
  const tag = tags.find((candidate) => "property" in candidate && candidate.property === property);
  return tag && "content" in tag ? String(tag.content) : null;
}

/** The event page's tags as the club's own page, and the event in a form machines can read. */
export function clubEventDetailMeta({
  data,
  matches,
}: {
  data?: EventDetailLoaderData;
  matches: MetaMatches;
}) {
  const brand = findBrandInMatches(matches);
  if (!data || !brand) return eventDetailMeta({ data });

  const longPath = Routes.community.event(data.community.slug, publicEventSlug(data.event));
  const tags = toClubTags(buildEventTags(data), { brand, origins: [data.origin], longPath });
  const url = findProperty(tags, "og:url") ?? toClubOrigin(brand.hostname);
  const imageUrl = findProperty(tags, "og:image");
  const clubPage = {
    "@id": toOrganizationId(brand.hostname),
    url: `${toClubOrigin(brand.hostname)}/`,
  };
  const eventNode = buildEventNode({
    data,
    url,
    imageUrl,
    toOrganizerPage: ({ slug }) => (slug === brand.communitySlug ? clubPage : null),
  });
  return [...tags, toStructuredDataTag(eventNode)];
}

/** The list itself is loaded in the browser, so this says what the page is about. */
export function clubEventsMeta({ matches }: { matches: MetaMatches }) {
  const brand = findBrandInMatches(matches);
  const title = `Events - ${brand?.displayName ?? "Club"}`;
  if (!brand) return [{ title }];

  const url = `${toClubOrigin(brand.hostname)}${CLUB_EVENTS_PATH}`;
  const description = `Upcoming and past events of ${brand.communityName}.`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: brand.displayName },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(brand.logoUrl ? [{ property: "og:image", content: brand.logoUrl }] : []),
  ];
}

/** The shared register tags look for the event page by its luhive.com route id. */
export function clubEventRegisterMeta({ matches }: { matches: MetaMatches }) {
  return eventRegisterMeta({
    matches: matches
      .filter((match) => match !== undefined)
      .map((match) =>
        match.id === "routes/club/event-detail"
          ? { ...match, id: "routes/web/event-detail" }
          : match,
      ),
  });
}

import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";
import { buildUrlElement } from "~/shared/lib/seo/sitemap-xml";

export type SitemapCommunity = { id: string; slug: string; updatedAt: string | null };
export type SitemapEvent = { slugOrId: string; communityId: string; updatedAt: string | null };

type LuhiveSitemapInput = {
  /** `luhive-sitemap.xml`: the pages that are not in the database. */
  staticSitemap: string;
  communities: SitemapCommunity[];
  events: SitemapEvent[];
  /** Communities whose pages redirect to their own address, which has its own sitemap. */
  movedCommunityIds: string[];
  /** From `buildRecapSitemapElements`. */
  recapElements: string[];
};

function findLatest(dates: (string | null)[]) {
  return dates.reduce(
    (latest, date) => (date && (!latest || date > latest) ? date : latest),
    null,
  );
}

/** The static pages, the hub, every community on Luhive with the events it hosts, and recaps. */
export function buildLuhiveSitemap({
  staticSitemap,
  communities,
  events,
  movedCommunityIds,
  recapElements,
}: LuhiveSitemapInput) {
  const movedIds = new Set(movedCommunityIds);
  const listed = communities
    .filter(({ id }) => !movedIds.has(id))
    .map((community) => {
      const hosted = events.filter(({ communityId }) => communityId === community.id);
      // The community page counts and lists its events, so a new event changes it too.
      const updatedAt = findLatest([community.updatedAt, ...hosted.map((event) => event.updatedAt)]);
      return { ...community, hosted, updatedAt };
    });

  const elements = [
    buildUrlElement(
      `${LUHIVE_ORIGIN}${Routes.hub}`,
      findLatest(listed.map(({ updatedAt }) => updatedAt)),
    ),
    ...listed.flatMap(({ slug, updatedAt, hosted }) => [
      buildUrlElement(`${LUHIVE_ORIGIN}${Routes.community.detail(slug)}`, updatedAt),
      ...hosted.map((event) =>
        buildUrlElement(
          `${LUHIVE_ORIGIN}${Routes.community.event(slug, event.slugOrId)}`,
          event.updatedAt,
        ),
      ),
    ]),
    ...recapElements,
  ];
  return staticSitemap.replace("</urlset>", () => `${elements.join("\n")}\n</urlset>`);
}

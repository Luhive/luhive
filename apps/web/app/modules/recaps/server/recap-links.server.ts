import { listVisibleRecaps } from "~/modules/recaps/data/recap-repo.server";
import { listRecapLinks } from "~/modules/recaps/model/recap-views";
import type { RecapListItem } from "~/modules/recaps/model/recap.types";

/** For the hub. */
export function listLatestRecapLinks(limit: number): RecapListItem[] {
  return listRecapLinks(listVisibleRecaps().slice(0, limit));
}

/** For the community's page. */
export function listCommunityRecapLinks(communitySlug: string): RecapListItem[] {
  return listRecapLinks(listVisibleRecaps().filter(({ community }) => community.slug === communitySlug));
}

/** For the event's page. `communitySlug` is the community that hosts it. */
export function findEventRecapLink(
  communitySlug: string,
  eventSlug: string | null,
): RecapListItem | null {
  if (!eventSlug) return null;
  const recaps = listVisibleRecaps().filter(
    (recap) => recap.community.slug === communitySlug && recap.eventSlug === eventSlug,
  );
  return listRecapLinks(recaps)[0] ?? null;
}

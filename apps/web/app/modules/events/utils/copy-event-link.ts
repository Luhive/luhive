import { toast } from "sonner";
import type { Event } from "~/shared/models/entity.types";
import { Routes } from "~/shared/lib/routing/routes";
import { toVisitorPath } from "~/modules/club-site/model/club-short-links";
import type { ClubAddress } from "~/modules/club-site/model/club-site.types";
import { toPublicUrl } from "~/modules/club-site/model/public-url";
import { publicEventSlug } from "~/modules/events/utils/event-slug";

/** `clubAddress` is for the dashboard, which is on Luhive while the event page may not be. */
export function buildEventUrl(
  communitySlug: string,
  event: Event,
  clubAddress: ClubAddress | null = null,
): string {
  const path = Routes.community.event(communitySlug, publicEventSlug(event));
  return toPublicUrl(clubAddress ? path : toVisitorPath(path), {
    luhiveOrigin: window.location.origin,
    clubAddress,
  });
}

export function copyEventLink(
  communitySlug: string,
  event: Event,
  clubAddress: ClubAddress | null = null,
): string {
  const url = buildEventUrl(communitySlug, event, clubAddress);
  navigator.clipboard.writeText(url);
  toast.success("Event link copied to clipboard!");
  return url;
}

import { toast } from "sonner";
import type { Event } from "~/shared/models/entity.types";
import { Routes } from "~/shared/lib/routing/routes";
import { toVisitorPath } from "~/modules/club-site/model/club-short-links";
import { publicEventSlug } from "~/modules/events/utils/event-slug";

export function buildEventUrl(communitySlug: string, event: Event): string {
  const path = Routes.community.event(communitySlug, publicEventSlug(event));
  return `${window.location.origin}${toVisitorPath(path)}`;
}

export function copyEventLink(communitySlug: string, event: Event): string {
  const url = buildEventUrl(communitySlug, event);
  navigator.clipboard.writeText(url);
  toast.success("Event link copied to clipboard!");
  return url;
}
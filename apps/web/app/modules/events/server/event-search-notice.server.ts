import type { ActionFunctionArgs } from "react-router";
import { findClubHostname } from "~/modules/club-site/data/club-site-repo.server";
import { toPublicUrl } from "~/modules/club-site/model/public-url";
import { requireEventHostAdmin } from "~/modules/events/server/require-event-manager.server";
import { publicEventSlug } from "~/modules/events/utils/event-slug";
import { Routes } from "~/shared/lib/routing/routes";
import { submitToIndexNow } from "~/shared/lib/seo/indexnow";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/** The event's address, or null when search engines should not know about it. */
async function findListedEventUrl(eventId: string) {
  const serviceClient = createServiceRoleClient();
  const { data: event, error } = await serviceClient
    .from("events")
    .select("id, slug, status, community_id")
    .eq("id", eventId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (event?.status !== "published") return null;

  const { data: community, error: communityError } = await serviceClient
    .from("communities")
    .select("slug, is_show")
    .eq("id", event.community_id)
    .maybeSingle();
  if (communityError) throw new Error(communityError.message);
  if (!community) return null;

  const hostname = await findClubHostname(serviceClient, event.community_id);
  // A club's own sitemap lists its events whether or not the hub shows the club.
  if (!community.is_show && !hostname) return null;
  return toPublicUrl(Routes.community.event(community.slug, publicEventSlug(event)), {
    luhiveOrigin: LUHIVE_ORIGIN,
    clubAddress: hostname ? { hostname, communitySlug: community.slug } : null,
  });
}

/** IndexNow asks not to send the same page again and again. */
const QUIET_PERIOD_MS = 10 * 60_000;
/** Events in their quiet period, and whether they were saved again during it. */
const recentlyAnnounced = new Map<string, { isChanged: boolean }>();

/**
 * Tells search engines that a published event is new or changed. Saves shortly after that are
 * sent once, at the end of the quiet period. Only on the real site, so test events never reach
 * them. Never throws: saving an event must not depend on this.
 */
export async function announceEventToSearch(eventId: string) {
  if (process.env.APP_URL?.trim().replace(/\/$/, "") !== LUHIVE_ORIGIN) return;

  const recent = recentlyAnnounced.get(eventId);
  if (recent) {
    recent.isChanged = true;
    return;
  }
  const announced = { isChanged: false };
  recentlyAnnounced.set(eventId, announced);
  setTimeout(() => {
    recentlyAnnounced.delete(eventId);
    if (announced.isChanged) void announceEventToSearch(eventId);
  }, QUIET_PERIOD_MS).unref();

  try {
    const url = await findListedEventUrl(eventId);
    if (url) await submitToIndexNow(new URL(url).hostname, [url]);
  } catch (error) {
    console.error("Failed to announce the event to search engines:", eventId, error);
  }
}

/** For events saved in the browser, which no server action sees. */
export async function eventSearchNoticeAction({ request }: ActionFunctionArgs) {
  const body = (await request.json().catch(() => null)) as { eventId?: unknown } | null;
  if (typeof body?.eventId !== "string") {
    return Response.json({ error: "Missing eventId" }, { status: 400 });
  }
  const access = await requireEventHostAdmin(request, body.eventId);
  if (!access.ok) return Response.json({ error: access.error }, { status: 403 });

  // Not awaited: the browser does not need the answer.
  void announceEventToSearch(body.eventId);
  return Response.json({ success: true });
}

import type { LoaderFunctionArgs } from "react-router";
import luhiveRobots from "~/assets/seo/luhive-robots.txt?raw";
import {
  listSitemapAnnouncements,
  listSitemapEvents,
} from "~/modules/club-site/data/club-sitemap-repo.server";
import { buildClubRobots, buildClubSitemap } from "~/modules/club-site/model/club-sitemap";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { createLuhiveSitemap } from "~/modules/hub/server/luhive-sitemap.server";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

/** Short, so a new event or a site that goes live is not held back by a cache. */
const CACHE_CONTROL = "public, max-age=300";

function respondWith(body: string, contentType: string) {
  return new Response(body, {
    headers: { "Content-Type": `${contentType}; charset=utf-8`, "Cache-Control": CACHE_CONTROL },
  });
}

/** `/robots.txt`: luhive.com and every club have their own. */
export function loadRobots({ context }: LoaderFunctionArgs) {
  const clubSite = context.get(clubSiteContext);
  return respondWith(clubSite ? buildClubRobots(clubSite.hostname) : luhiveRobots, "text/plain");
}

/** `/sitemap.xml`. A failed read is an error, so a crawler never takes a short list for the full one. */
export async function loadSitemap({ context }: LoaderFunctionArgs) {
  const clubSite = context.get(clubSiteContext);
  const { supabase } = context.get(requestSupabaseContext);
  if (!clubSite) return respondWith(await createLuhiveSitemap(supabase), "application/xml");

  const [events, announcements] = await Promise.all([
    listSitemapEvents(supabase, clubSite.communityId),
    listSitemapAnnouncements(supabase, clubSite.communityId),
  ]);
  return respondWith(buildClubSitemap({ site: clubSite, events, announcements }), "application/xml");
}

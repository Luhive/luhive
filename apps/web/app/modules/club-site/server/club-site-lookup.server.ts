import { findLiveClubSite } from "~/modules/club-site/data/club-site-repo.server";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

const CACHE_TTL_MS = 60_000;
/** Visitors choose the Host header, so the cache must not grow with it. */
const MAX_CACHED_HOSTNAMES = 200;

const siteByHostname = new Map<string, { site: ClubSite | null; expiresAt: number }>();

function rememberSite(hostname: string, site: ClubSite | null) {
  if (siteByHostname.size >= MAX_CACHED_HOSTNAMES) siteByHostname.clear();
  siteByHostname.set(hostname, { site, expiresAt: Date.now() + CACHE_TTL_MS });
}

function isLuhiveHostname(hostname: string) {
  const appUrl = process.env.APP_URL?.trim();
  const appHostname = appUrl ? new URL(appUrl).hostname : "luhive.com";
  return (
    hostname === appHostname ||
    hostname === `www.${appHostname}` ||
    hostname === "localhost" ||
    // Health probes and direct container addresses. A club site always has a letter in its name.
    /^[\d.]+$/.test(hostname) ||
    hostname.startsWith("[")
  );
}

/**
 * The club site served on this hostname, or null for Luhive itself.
 * A failed lookup keeps the last known answer, so a database hiccup cannot
 * turn a club's address into the Luhive landing page.
 */
export async function findClubSiteByHostname(rawHostname: string): Promise<ClubSite | null> {
  const hostname = rawHostname.toLowerCase();
  if (isLuhiveHostname(hostname)) return null;

  const cached = siteByHostname.get(hostname);
  if (cached && cached.expiresAt > Date.now()) return cached.site;

  try {
    const site = await findLiveClubSite(createServiceRoleClient(), hostname);
    rememberSite(hostname, site);
    return site;
  } catch (error) {
    console.error("Failed to look up club site:", hostname, error);
    return cached?.site ?? null;
  }
}

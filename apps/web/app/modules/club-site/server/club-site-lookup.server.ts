import { findClubSite } from "~/modules/club-site/data/club-site-repo.server";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

const CACHE_TTL_MS = 60_000;
/** Visitors choose the Host header, so the cache must not grow with it. */
const MAX_CACHED_HOSTNAMES = 200;

const siteByHostname = new Map<string, { site: ClubSite | null; expiresAt: number }>();

function rememberSite(hostname: string, site: ClubSite | null) {
  // Re-inserting moves the hostname to the end, so the first key is the oldest answer.
  siteByHostname.delete(hostname);
  if (siteByHostname.size >= MAX_CACHED_HOSTNAMES) {
    const [oldestHostname] = siteByHostname.keys();
    siteByHostname.delete(oldestHostname);
  }
  siteByHostname.set(hostname, { site, expiresAt: Date.now() + CACHE_TTL_MS });
}

/** Hostnames that are never a club site, so luhive.com does not depend on the lookup. */
function isLuhiveHostname(hostname: string) {
  const appUrl = process.env.APP_URL?.trim() ?? "";
  const appHostname = URL.canParse(appUrl) ? new URL(appUrl).hostname : "luhive.com";
  return (
    hostname === appHostname ||
    hostname === `www.${appHostname}` ||
    hostname === "localhost" ||
    // IP addresses, used by health checks.
    /^[\d.]+$/.test(hostname) ||
    hostname.startsWith("[")
  );
}

/**
 * The club site served on this hostname, or null for Luhive itself. Never throws: a failed
 * lookup keeps the last known answer, so a database problem cannot turn a club's address
 * into the Luhive landing page or break luhive.com.
 */
export async function findClubSiteByHostname(rawHostname: string): Promise<ClubSite | null> {
  const hostname = rawHostname.toLowerCase();
  if (isLuhiveHostname(hostname)) return null;

  const cached = siteByHostname.get(hostname);
  if (cached && cached.expiresAt > Date.now()) return cached.site;

  try {
    const site = await findClubSite(createServiceRoleClient(), hostname);
    rememberSite(hostname, site);
    return site;
  } catch (error) {
    console.error("Failed to look up club site:", hostname, error);
    return cached?.site ?? null;
  }
}

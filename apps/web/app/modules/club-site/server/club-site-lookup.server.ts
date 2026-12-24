import {
  findClubHostnameBySlug,
  findClubSite,
} from "~/modules/club-site/data/club-site-repo.server";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

const CACHE_TTL_MS = 60_000;
/** Visitors choose the hostname and the slug, so the caches must not grow with them. */
const MAX_CACHED_KEYS = 200;

/**
 * Remembers answers for a minute. Never throws: a failed lookup keeps the last known
 * answer, or null when there is none.
 */
function cacheLookup<Value>(find: (key: string) => Promise<Value | null>) {
  const answers = new Map<string, { value: Value | null; expiresAt: number }>();

  return async (key: string): Promise<Value | null> => {
    const cached = answers.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    try {
      const value = await find(key);
      // Re-inserting moves the key to the end, so the first key is the oldest answer.
      answers.delete(key);
      if (answers.size >= MAX_CACHED_KEYS) {
        const [oldestKey] = answers.keys();
        answers.delete(oldestKey);
      }
      answers.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
      return value;
    } catch (error) {
      console.error("Failed to look up club site:", key, error);
      return cached?.value ?? null;
    }
  };
}

const findSite = cacheLookup((hostname) => findClubSite(createServiceRoleClient(), hostname));
const findHostname = cacheLookup((slug) => findClubHostnameBySlug(createServiceRoleClient(), slug));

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

  return findSite(hostname);
}

/**
 * The club site that has replaced this community's pages on Luhive, or null. A draft does not
 * count, so it can be tested on its address while members stay on luhive.com.
 */
export async function findActiveClubSiteBySlug(communitySlug: string): Promise<ClubSite | null> {
  const hostname = await findHostname(communitySlug);
  if (!hostname) return null;
  // Same cached answer as the club's address, so the two never redirect to each other.
  const site = await findClubSiteByHostname(hostname);
  return site?.status === "live" ? site : null;
}

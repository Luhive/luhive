import { createContext } from "react-router";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";

/** The club site this request is for, or null on luhive.com. Set by `clubSiteMiddleware`. */
export const clubSiteContext = createContext<ClubSite | null>(null);

/**
 * The address the visitor is on. Login must return here, because session cookies
 * belong to one host. `publicOrigin` stays the address used in emails.
 */
export function visitorOrigin(
  request: Request,
  clubSite: Pick<ClubSite, "hostname"> | null,
): string {
  if (!clubSite) return publicOrigin(request);
  // Local club addresses keep their port and plain http.
  if (clubSite.hostname.endsWith(".localhost")) return new URL(request.url).origin;
  return `https://${clubSite.hostname}`;
}

import { redirect, type MiddlewareFunction } from "react-router";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { findClubSiteByHostname } from "~/modules/club-site/server/club-site-lookup.server";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";
import { Routes } from "~/shared/lib/routing/routes";

/** Pages outside the community that still work on a club's own address. */
const SHARED_PATHS = [
  Routes.login,
  Routes.signup,
  Routes.logout,
  Routes.profile,
  Routes.privacyPolicy,
  Routes.termsOfService,
  Routes.unsubscribe,
  "/auth",
  "/api",
  "/certificate",
  "/stats.js",
];

/** Sign-in and sign-up send people to the hub by default; on a club site that means its home. */
const CLUB_HOME_PATHS: string[] = [Routes.home, Routes.hub];

function isPathWithin(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** Where a page request on a club address should go instead, or null to serve it here. */
function findRedirectTarget(request: Request, clubSite: ClubSite): string | null {
  const { pathname, search } = new URL(request.url);
  const clubHome = Routes.community.detail(clubSite.communitySlug);

  if (CLUB_HOME_PATHS.includes(pathname)) return `${clubHome}${search}`;
  if ([clubHome, ...SHARED_PATHS].some((base) => isPathWithin(pathname, base))) return null;
  // The dashboard, other communities and the rest of Luhive live on luhive.com.
  return `${publicOrigin(request)}${pathname}${search}`;
}

/** Shows only the club's own pages when the request came in on the club's address. */
export const clubSiteMiddleware: MiddlewareFunction<Response> = async (
  { request, context },
  next,
) => {
  const clubSite = await findClubSiteByHostname(new URL(request.url).hostname);
  if (!clubSite) return next();

  context.set(clubSiteContext, clubSite);

  const isPageRequest = request.method === "GET" || request.method === "HEAD";
  const target = isPageRequest ? findRedirectTarget(request, clubSite) : null;
  if (target) return redirect(target, { headers: { "Cache-Control": "private, no-store" } });

  return next();
};

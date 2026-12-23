import type { ClubSite } from "~/modules/club-site/model/club-site.types";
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

/** React Router adds this to its own data requests; it must not end up in the address bar. */
const DATA_REQUEST_PARAM = "_routes";

function withoutDataRequestParam(search: string) {
  const params = new URLSearchParams(search);
  if (!params.has(DATA_REQUEST_PARAM)) return search;
  params.delete(DATA_REQUEST_PARAM);
  return params.size > 0 ? `?${params}` : "";
}

/** Whole segments only: `/c/club` does not cover `/c/club-two`. */
function isPathWithin(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

type ClubAddressRequest = {
  method: string;
  pathname: string;
  /** Query string with its leading `?`, or empty. */
  search: string;
  clubSite: Pick<ClubSite, "communitySlug" | "status">;
  luhiveOrigin: string;
};

/** Where a request on a club address should go instead, or null to serve it there. */
export function findClubAddressRedirect({
  method,
  pathname,
  search,
  clubSite,
  luhiveOrigin,
}: ClubAddressRequest): string | null {
  if (method !== "GET" && method !== "HEAD") return null;

  const query = withoutDataRequestParam(search);
  const communityPath = Routes.community.detail(clubSite.communitySlug);
  if (clubSite.status === "off") return `${luhiveOrigin}${communityPath}${query}`;
  if (pathname === Routes.home) return null;

  // The club's own page replaces both the hub and the community page.
  const isReplacedByHome = [Routes.hub, communityPath].includes(pathname.replace(/\/$/, ""));
  if (isReplacedByHome) return `${Routes.home}${query}`;
  if ([communityPath, ...SHARED_PATHS].some((base) => isPathWithin(pathname, base))) return null;

  // The dashboard, other communities and the rest of Luhive live on luhive.com.
  return `${luhiveOrigin}${pathname}${query}`;
}

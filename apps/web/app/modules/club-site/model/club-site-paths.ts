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

const CLUB_HOME_PATHS: string[] = [Routes.home, Routes.hub];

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

  const communityPath = Routes.community.detail(clubSite.communitySlug);
  if (clubSite.status === "off") return `${luhiveOrigin}${communityPath}${search}`;
  if (CLUB_HOME_PATHS.includes(pathname)) return `${communityPath}${search}`;
  if ([communityPath, ...SHARED_PATHS].some((base) => isPathWithin(pathname, base))) return null;

  // The dashboard, other communities and the rest of Luhive live on luhive.com.
  return `${luhiveOrigin}${pathname}${search}`;
}

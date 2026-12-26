import { CLUB_LANGUAGES } from "~/modules/club-site/model/club-content-schema";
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
  "/robots.txt",
  "/sitemap.xml",
];

/** First segments that belong to Luhive's own pages, so no event can use them as a short address. */
export const LUHIVE_SEGMENTS = new Set([
  "api",
  "app",
  "auth",
  "az",
  "blog",
  "brand",
  "branding",
  "c",
  "certificate",
  "create-community",
  "dashboard",
  "directory",
  "hub",
  "hub-legacy",
  "llms.txt",
  "login",
  "logout",
  "press",
  "privacy-policy",
  "profile",
  "robots.txt",
  "signup",
  "sitemap.xml",
  "stats.js",
  "terms-of-service",
  "tools",
  "unsubscribe",
]);

/** The community's list of events, on the club's own address. */
export const CLUB_EVENTS_PATH = "/events";

/** The home page in each language, so no event can use them as a short address. */
const HOME_PATHS = new Set(CLUB_LANGUAGES.map((language) => `/${language}`));

// Matches the club routes in `routes.ts`. A dot means a file, never an event.
const SHORT_PATHS = [
  /^\/events$/,
  /^\/announcements\/(?!new$)[^/.]+$/,
  /^\/(?!events(?:\/|$)|announcements(?:\/|$))[^/.]+(?:\/register|\/join\/[^/]+|\/invite\/accept)?$/,
];

/** Forms and account pages: the same on every club, or meant for one person. */
const UNLISTED_PATHS = [
  Routes.login,
  Routes.signup,
  Routes.logout,
  Routes.profile,
  Routes.privacyPolicy,
  Routes.termsOfService,
  Routes.unsubscribe,
  "/auth",
];
const UNLISTED_EVENT_PATH = /^\/[^/]+\/(?:register|join\/[^/]+|invite\/accept)\/?$/;

/** Pages of a club address that do not belong in search results. */
export function isUnlistedClubPath(pathname: string) {
  return (
    UNLISTED_PATHS.some((base) => isPathWithin(pathname, base)) || UNLISTED_EVENT_PATH.test(pathname)
  );
}

/** React Router adds this to its own data requests; it must not end up in the address bar. */
const DATA_REQUEST_PARAM = "_routes";

export function withoutDataRequestParam(search: string) {
  const params = new URLSearchParams(search);
  if (!params.has(DATA_REQUEST_PARAM)) return search;
  params.delete(DATA_REQUEST_PARAM);
  return params.size > 0 ? `?${params}` : "";
}

/** Whole segments only: `/c/club` does not cover `/c/club-two`. */
function isPathWithin(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

function isClubShortPath(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  return (
    !LUHIVE_SEGMENTS.has(path.split("/")[1]) &&
    !HOME_PATHS.has(path) &&
    SHORT_PATHS.some((pattern) => pattern.test(path))
  );
}

/** `/c/<club>/my-event` is `/my-event` on the club's own address. Null when there is no short one. */
export function findClubShortPath(pathname: string, communitySlug: string): string | null {
  const communityPath = Routes.community.detail(communitySlug);
  if (!pathname.startsWith(`${communityPath}/`)) return null;

  const shortPath = pathname.slice(communityPath.length).replace(/\/$/, "");
  return isClubShortPath(shortPath) ? shortPath : null;
}

/** A link to a community page, short when the club's address has a short one. */
export function toClubPath(pathname: string, communitySlug: string): string {
  return findClubShortPath(pathname, communitySlug) ?? pathname;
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
  if (pathname === Routes.home || HOME_PATHS.has(pathname.replace(/\/$/, ""))) return null;

  // The club's own page replaces both the hub and the community page.
  const isReplacedByHome = [Routes.hub, communityPath].includes(pathname.replace(/\/$/, ""));
  if (isReplacedByHome) return `${Routes.home}${query}`;

  const shortPath = findClubShortPath(pathname, clubSite.communitySlug);
  if (shortPath) return `${shortPath}${query}`;
  if (isClubShortPath(pathname)) return null;
  if ([communityPath, ...SHARED_PATHS].some((base) => isPathWithin(pathname, base))) return null;

  // The dashboard, other communities and the rest of Luhive live on luhive.com.
  return `${luhiveOrigin}${pathname}${query}`;
}

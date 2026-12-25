import { redirect, type MiddlewareFunction } from "react-router";
import {
  buildLanguageCookie,
  findHomePathLanguage,
  findLanguageChoice,
  findRememberedLanguage,
  inLanguage,
  toClubHomePath,
} from "~/modules/club-site/model/club-language";
import {
  findClubAddressRedirect,
  isUnlistedClubPath,
  withoutDataRequestParam,
} from "~/modules/club-site/model/club-site-paths";
import { findClubPageRedirect } from "~/modules/club-site/model/public-url";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import {
  findActiveClubSiteBySlug,
  findClubSiteByHostname,
} from "~/modules/club-site/server/club-site-lookup.server";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";
import { Routes } from "~/shared/lib/routing/routes";

const REDIRECT_OPTIONS = { headers: { "Cache-Control": "private, no-store" } };

/** On Luhive, a club's community and event pages open on the club's own address. */
async function findRedirectToClub(request: Request): Promise<string | null> {
  const { pathname, search } = new URL(request.url);
  if (!pathname.startsWith(`${Routes.community.base}/`)) return null;

  const clubSite = await findActiveClubSiteBySlug(pathname.split("/")[2]);
  if (!clubSite) return null;
  return findClubPageRedirect({
    method: request.method,
    pathname,
    search,
    clubAddress: clubSite,
    luhiveOrigin: publicOrigin(request),
  });
}

/** A copy, because the headers of a response passed on from another server cannot be changed. */
function withHeaders(response: Response, change: (headers: Headers) => void) {
  const changed = new Response(response.body, response);
  change(changed.headers);
  return changed;
}

/** Shows only the club's own pages on the club's address, and sends its Luhive pages there. */
export const clubSiteMiddleware: MiddlewareFunction<Response> = async (
  { request, context },
  next,
) => {
  const { hostname, pathname, search, protocol } = new URL(request.url);
  const clubSite = await findClubSiteByHostname(hostname);
  if (!clubSite) {
    const clubUrl = await findRedirectToClub(request);
    // Permanent, so search engines move what they know about the community to the club. No
    // browser keeps it, because of `no-store`.
    return clubUrl ? redirect(clubUrl, { ...REDIRECT_OPTIONS, status: 301 }) : next();
  }

  const languageChoice =
    request.method === "GET" ? findLanguageChoice(request.url, clubSite.content) : null;
  if (languageChoice) {
    const { location, cookie } = languageChoice;
    return redirect(location, { headers: { ...REDIRECT_OPTIONS.headers, "Set-Cookie": cookie } });
  }

  // The home page has an address for each language, so search engines can find them all.
  const isPageRequest = request.method === "GET" || request.method === "HEAD";
  const homeLanguage = findHomePathLanguage(pathname, clubSite.content);
  const language =
    homeLanguage ?? findRememberedLanguage(clubSite.content, request.headers.get("Cookie"));
  const homeCookie = homeLanguage && buildLanguageCookie(homeLanguage, protocol);
  const homePath = toClubHomePath(language ?? clubSite.defaultLanguage, clubSite.defaultLanguage);
  const isHomePage = homeLanguage !== null || pathname === Routes.home;
  if (isPageRequest && isHomePage && pathname !== homePath) {
    const headers = new Headers(REDIRECT_OPTIONS.headers);
    if (homeCookie) headers.set("Set-Cookie", homeCookie);
    return redirect(`${homePath}${withoutDataRequestParam(search)}`, { headers });
  }
  context.set(clubSiteContext, inLanguage(clubSite, language));

  const redirectUrl = findClubAddressRedirect({
    method: request.method,
    pathname,
    search,
    clubSite,
    luhiveOrigin: publicOrigin(request),
  });
  const response = redirectUrl
    ? redirect(redirectUrl, REDIRECT_OPTIONS)
    : await next();

  const isUnlisted = clubSite.status === "draft" || isUnlistedClubPath(pathname);
  if (!isUnlisted && !homeCookie) return response;
  return withHeaders(response, (headers) => {
    if (isUnlisted) headers.set("X-Robots-Tag", "noindex");
    if (homeCookie) headers.append("Set-Cookie", homeCookie);
  });
};

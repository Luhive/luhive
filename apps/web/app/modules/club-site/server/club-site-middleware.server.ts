import { redirect, type MiddlewareFunction } from "react-router";
import { findLanguageChoice, inVisitorLanguage } from "~/modules/club-site/model/club-language";
import { findClubAddressRedirect } from "~/modules/club-site/model/club-site-paths";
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
function hideFromSearch(response: Response) {
  const hidden = new Response(response.body, response);
  hidden.headers.set("X-Robots-Tag", "noindex");
  return hidden;
}

/** Shows only the club's own pages on the club's address, and sends its Luhive pages there. */
export const clubSiteMiddleware: MiddlewareFunction<Response> = async (
  { request, context },
  next,
) => {
  const { hostname, pathname, search } = new URL(request.url);
  const clubSite = await findClubSiteByHostname(hostname);
  if (!clubSite) {
    const clubUrl = await findRedirectToClub(request);
    return clubUrl ? redirect(clubUrl, REDIRECT_OPTIONS) : next();
  }

  const languageChoice =
    request.method === "GET" ? findLanguageChoice(request.url, clubSite.content) : null;
  if (languageChoice) {
    const { location, cookie } = languageChoice;
    return redirect(location, { headers: { ...REDIRECT_OPTIONS.headers, "Set-Cookie": cookie } });
  }

  context.set(clubSiteContext, inVisitorLanguage(clubSite, request.headers.get("Cookie")));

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

  return clubSite.status === "draft" ? hideFromSearch(response) : response;
};

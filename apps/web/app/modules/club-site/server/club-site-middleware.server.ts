import { redirect, type MiddlewareFunction } from "react-router";
import { findClubAddressRedirect } from "~/modules/club-site/model/club-site-paths";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { findClubSiteByHostname } from "~/modules/club-site/server/club-site-lookup.server";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";

/** Shows only the club's own pages when the request came in on the club's address. */
export const clubSiteMiddleware: MiddlewareFunction<Response> = async (
  { request, context },
  next,
) => {
  const { hostname, pathname, search } = new URL(request.url);
  const clubSite = await findClubSiteByHostname(hostname);
  if (!clubSite) return next();

  context.set(clubSiteContext, clubSite);

  const redirectUrl = findClubAddressRedirect({
    method: request.method,
    pathname,
    search,
    clubSite,
    luhiveOrigin: publicOrigin(request),
  });
  const response = redirectUrl
    ? redirect(redirectUrl, { headers: { "Cache-Control": "private, no-store" } })
    : await next();

  if (clubSite.status === "draft") response.headers.set("X-Robots-Tag", "noindex");
  return response;
};

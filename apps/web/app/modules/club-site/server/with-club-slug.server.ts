import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";

type RouteArgs = LoaderFunctionArgs | ActionFunctionArgs;

/**
 * Lets a community page's loader or action run on a short club address, where the
 * community comes from the hostname. On luhive.com these addresses do not exist.
 */
export function withClubSlug<Args extends RouteArgs, Result>(handler: (args: Args) => Result) {
  return (args: Args): Result => {
    const clubSite = args.context.get(clubSiteContext);
    if (!clubSite) throw new Response("Not Found", { status: 404, statusText: "Not Found" });
    return handler({ ...args, params: { ...args.params, slug: clubSite.communitySlug } });
  };
}

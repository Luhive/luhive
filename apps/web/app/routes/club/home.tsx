import type { LoaderFunctionArgs } from "react-router";
import { findHomePathLanguage } from "~/modules/club-site/model/club-language";
import { loadClubHomePage } from "~/modules/club-site/server/club-home-loader.server";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";

export { default, headers, meta } from "~/routes/web/index";

/** `/en`, `/ru`: the page at `/` in another language, only where the club offers it. */
export async function loader(args: LoaderFunctionArgs) {
  const clubSite = args.context.get(clubSiteContext);
  const { pathname } = new URL(args.request.url);
  if (!clubSite || !findHomePathLanguage(pathname, clubSite.content))
    throw new Response("Not Found", { status: 404, statusText: "Not Found" });
  return loadClubHomePage(args, clubSite);
}

import { data, type LoaderFunctionArgs } from "react-router";
import { buildClubHomeMeta } from "~/modules/club-site/model/club-home-meta";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { loadClubHome } from "~/modules/club-site/server/club-home.server";
import { getIpLocation } from "~/modules/community/utils/get-ip-location";
import { getUserAgent } from "~/modules/community/utils/user-agent";
import { prepareVisitAnalytics, type VisitAnalytics } from "~/modules/community/utils/visit-tracker";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";
import { uncachedHeaders } from "~/shared/lib/http/shared-cache.server";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

/** Meta is built here, so the landing page, which shares the route, does not carry it. */
export async function loadClubHomePage(
  { request, context }: LoaderFunctionArgs,
  clubSite: ClubSite,
) {
  const { supabase, findAuthUser } = context.get(requestSupabaseContext);
  const clubHome = await loadClubHome({
    clubSite,
    supabase,
    findAuthUser,
    luhiveOrigin: publicOrigin(request),
  });
  const visitAnalytics: VisitAnalytics = {
    ...prepareVisitAnalytics(getUserAgent(request), getIpLocation(request), false),
    site: "club",
  };
  return data(
    { clubHome, visitAnalytics, clubMeta: buildClubHomeMeta(clubSite) },
    { headers: uncachedHeaders() },
  );
}

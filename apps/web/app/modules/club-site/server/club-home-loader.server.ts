import { data, type LoaderFunctionArgs } from "react-router";
import { buildClubHomeMeta } from "~/modules/club-site/model/club-home-meta";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { loadClubHome } from "~/modules/club-site/server/club-home.server";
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
  return data({ clubHome, clubMeta: buildClubHomeMeta(clubSite) }, { headers: uncachedHeaders() });
}

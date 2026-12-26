import type { SupabaseClient } from "@supabase/supabase-js";
import luhiveSitemap from "~/assets/seo/luhive-sitemap.xml?raw";
import { listLiveClubCommunityIds } from "~/modules/club-site/data/club-site-repo.server";
import {
  listPublishedEvents,
  listSitemapCommunities,
} from "~/modules/hub/data/luhive-sitemap-repo.server";
import { buildLuhiveSitemap } from "~/modules/hub/model/luhive-sitemap";
import { listPublishedRecaps } from "~/modules/recaps/data/recap-repo.server";
import { buildRecapSitemapElements } from "~/modules/recaps/model/recap-sitemap";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import type { Database } from "~/shared/models/database.types";

export async function createLuhiveSitemap(supabase: SupabaseClient<Database>) {
  const [communities, events, movedCommunityIds] = await Promise.all([
    listSitemapCommunities(supabase),
    listPublishedEvents(supabase),
    listLiveClubCommunityIds(createServiceRoleClient()),
  ]);
  return buildLuhiveSitemap({
    staticSitemap: luhiveSitemap,
    communities,
    events,
    movedCommunityIds,
    recapElements: buildRecapSitemapElements(listPublishedRecaps()),
  });
}

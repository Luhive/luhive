import { meta as announcementMeta } from "~/modules/announcements/model/announcement-detail-meta";
import type { AnnouncementDetailLoaderData } from "~/modules/announcements/server/announcement-detail-loader.server";
import { findBrandInMatches, toClubTags } from "~/modules/club-site/model/club-seo";
import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";

type MetaMatch = { id: string; loaderData?: unknown; data?: unknown };

export function clubAnnouncementMeta({
  data,
  matches,
}: {
  data?: AnnouncementDetailLoaderData;
  matches: (MetaMatch | undefined)[];
}) {
  const tags = announcementMeta({ data });
  const brand = findBrandInMatches(matches);
  if (!data?.announcement || !data.community || !brand) return tags;

  // The shared announcement tags always use luhive.com.
  const longPath = Routes.community.announcement(data.community.slug, data.announcement.id);
  return toClubTags<object>(tags, { brand, origins: [LUHIVE_ORIGIN], longPath });
}

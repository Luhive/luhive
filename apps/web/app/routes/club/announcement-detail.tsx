import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import { loader as announcementLoader } from "~/modules/announcements/server/announcement-detail-loader.server";

export { clubAnnouncementMeta as meta } from "~/modules/club-site/model/club-announcement-meta";
export { default } from "~/routes/web/announcement-detail";

export const loader = withClubSlug(announcementLoader);

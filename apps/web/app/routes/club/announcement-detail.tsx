import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import { loader as announcementLoader } from "~/modules/announcements/server/announcement-detail-loader.server";

export { default, meta } from "~/routes/web/announcement-detail";

export const loader = withClubSlug(announcementLoader);

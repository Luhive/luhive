import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import { action as eventAction } from "~/modules/events/server/event-detail-action.server";
import { loader as eventLoader } from "~/modules/events/server/event-detail-loader.server";

export { clubEventDetailMeta as meta } from "~/modules/club-site/model/club-event-meta";
export { default, shouldRevalidate } from "~/routes/web/event-detail";

export const loader = withClubSlug(eventLoader);
export const action = withClubSlug(eventAction);

import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import { action as eventAction } from "~/modules/events/server/event-detail-action.server";
import { loader as registerLoader } from "~/modules/events/server/event-register-loader.server";

export { clubEventRegisterMeta as meta } from "~/modules/club-site/model/club-event-meta";
export { default } from "~/routes/web/event-register";

export const loader = withClubSlug(registerLoader);
export const action = withClubSlug(eventAction);

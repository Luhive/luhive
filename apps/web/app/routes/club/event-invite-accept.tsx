import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import { loader as inviteLoader } from "~/modules/events/server/event-invite-accept-loader.server";

export { default } from "~/routes/web/event-invite-accept";

export const loader = withClubSlug(inviteLoader);

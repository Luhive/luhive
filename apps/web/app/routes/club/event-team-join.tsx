import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import {
  action as joinAction,
  loader as joinLoader,
} from "~/modules/events/server/event-team-join.server";

export { default } from "~/routes/web/event-team-join";

export const loader = withClubSlug(joinLoader);
export const action = withClubSlug(joinAction);

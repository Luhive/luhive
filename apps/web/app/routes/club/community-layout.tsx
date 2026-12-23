import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";
import { action as communityAction } from "~/modules/community/server/community-action.server";
import { loader as communityLoader } from "~/modules/community/server/community-layout-loader.server";

export { default, meta, shouldRevalidate } from "~/routes/web/community-layout";

export const loader = withClubSlug(communityLoader);
export const action = withClubSlug(communityAction);

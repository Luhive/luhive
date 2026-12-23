import { useRouteLoaderData } from "react-router";
import type { CommunityLayoutLoaderData } from "~/modules/community/server/community-layout-loader.server";

/** The community around this page, on luhive.com or on a club's own address. */
export function useCommunityLayoutData() {
  const communityData = useRouteLoaderData("routes/web/community-layout");
  const clubData = useRouteLoaderData("routes/club/community-layout");
  return (communityData ?? clubData) as CommunityLayoutLoaderData | undefined;
}

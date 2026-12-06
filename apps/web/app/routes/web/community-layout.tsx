export { loader } from "~/modules/community/server/community-layout-loader.server";
export { action } from "~/modules/community/server/community-action.server";
export { meta } from "~/modules/community/model/community-meta";

export function shouldRevalidate({
  currentParams,
  nextParams,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}: {
  currentParams: { slug?: string };
  nextParams: { slug?: string };
  nextUrl: URL;
  formMethod?: string;
  defaultShouldRevalidate: boolean;
}) {
  // Moving to another community must load that community, not keep this one.
  if (currentParams.slug !== nextParams.slug) return true;
  if (nextUrl.searchParams.has("published")) return true;
  if (formMethod === "GET" || formMethod === undefined) return false;
  return defaultShouldRevalidate;
}

import { Outlet } from "react-router";

export default function CommunityLayout() {
  return <Outlet />;
}

import { toClubPath } from "~/modules/club-site/model/club-site-paths";
import type { ClubAddress } from "~/modules/club-site/model/club-site.types";
import { Routes } from "~/shared/lib/routing/routes";

type PublicUrlOptions = {
  luhiveOrigin: string;
  /** The community's own address, or null when it is only on Luhive. */
  clubAddress: ClubAddress | null;
};

/**
 * The full link visitors should get for a `Routes.community` path: on the community's own
 * address when it has one, otherwise on Luhive.
 */
export function toPublicUrl(
  pathname: string,
  { luhiveOrigin, clubAddress }: PublicUrlOptions,
): string {
  if (!clubAddress) return Routes.absolute(luhiveOrigin, pathname);

  // Keeps Luhive's protocol and port, so it also works on localhost.
  const clubUrl = new URL(luhiveOrigin);
  clubUrl.hostname = clubAddress.hostname;

  const communityPath = Routes.community.detail(clubAddress.communitySlug);
  if (pathname === communityPath) return clubUrl.origin;
  // Another community's page stays on Luhive.
  if (!pathname.startsWith(`${communityPath}/`)) return Routes.absolute(luhiveOrigin, pathname);
  return Routes.absolute(clubUrl.origin, toClubPath(pathname, clubAddress.communitySlug));
}

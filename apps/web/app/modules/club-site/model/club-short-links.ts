import { redirect } from "react-router";
import { findClubShortPath, toClubPath } from "~/modules/club-site/model/club-site-paths";

/** `<html>` attribute with the club's community slug. Only there on a club address. */
export const CLUB_SLUG_ATTRIBUTE = "data-club-slug";

/** Browser only. The path to show or copy: short on a club address, unchanged on luhive.com. */
export function toVisitorPath(pathname: string): string {
  const communitySlug = document.documentElement.getAttribute(CLUB_SLUG_ATTRIBUTE);
  return communitySlug ? toClubPath(pathname, communitySlug) : pathname;
}

/**
 * Runs in the browser. Shared pages link to `/c/<club>/...`; this opens the short
 * address without asking the server first.
 */
export async function clubShortLinksMiddleware<Result>(
  { request }: { request: Request },
  next: () => Promise<Result>,
): Promise<Result> {
  const communitySlug = document.documentElement.getAttribute(CLUB_SLUG_ATTRIBUTE);
  if (communitySlug && request.method === "GET") {
    const { pathname, search, hash } = new URL(request.url);
    const shortPath = findClubShortPath(pathname, communitySlug);
    if (shortPath) throw redirect(`${shortPath}${search}${hash}`);
  }
  return next();
}

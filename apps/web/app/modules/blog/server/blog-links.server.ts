import { listVisiblePosts } from "~/modules/blog/data/blog-repo.server";
import { listPostLinks } from "~/modules/blog/model/blog-views";
import type { BlogListItem } from "~/modules/blog/model/blog.types";

/** For the hub. */
export function listLatestPostLinks(limit: number): BlogListItem[] {
  return listPostLinks(listVisiblePosts().slice(0, limit));
}

/** For the community's page. */
export function listCommunityRecapLinks(communitySlug: string): BlogListItem[] {
  return listPostLinks(
    listVisiblePosts().filter(({ community }) => community.slug === communitySlug),
  );
}

/** For the event's page. `communitySlug` is the community that hosts it. */
export function findEventRecapLink(
  communitySlug: string,
  eventSlug: string | null,
): BlogListItem | null {
  if (!eventSlug) return null;
  const recaps = listVisiblePosts().filter(
    (post) => post.community.slug === communitySlug && post.eventSlug === eventSlug,
  );
  return listPostLinks(recaps)[0] ?? null;
}

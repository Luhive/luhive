import { listVisiblePosts } from "~/modules/blog/data/blog-repo.server";
import { listPostLinks } from "~/modules/blog/model/blog-views";
import type { BlogListItem, BlogPost } from "~/modules/blog/model/blog.types";

function isRecap(post: BlogPost) {
  return post.category === "recap";
}

/** For the hub: the newest posts of every category. */
export function listLatestPostLinks(limit: number): BlogListItem[] {
  return listPostLinks(listVisiblePosts().slice(0, limit));
}

/** For the community's page. */
export function listCommunityRecapLinks(communitySlug: string): BlogListItem[] {
  return listPostLinks(
    listVisiblePosts()
      .filter(isRecap)
      .filter(({ community }) => community.slug === communitySlug),
  );
}

/** For the event's page. `communitySlug` is the community that hosts it. */
export function findEventRecapLink(
  communitySlug: string,
  eventSlug: string | null,
): BlogListItem | null {
  if (!eventSlug) return null;
  const recaps = listVisiblePosts()
    .filter(isRecap)
    .filter((recap) => recap.community.slug === communitySlug && recap.eventSlug === eventSlug);
  return listPostLinks(recaps)[0] ?? null;
}

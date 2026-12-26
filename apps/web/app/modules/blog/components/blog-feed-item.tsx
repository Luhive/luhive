import { useRef } from "react";
import { Link, useViewTransitionState } from "react-router";
import { BlogCommunityLink } from "~/modules/blog/components/blog-community-link";
import { BlogDate } from "~/modules/blog/components/blog-date";
import { BlogImage } from "~/modules/blog/components/blog-image";
import {
  COVER_TRANSITION_NAME,
  singlePhotoClassName,
  stripClassName,
  stripPhotoClassName,
} from "~/modules/blog/components/blog-strip-class-names";
import { BlogRow } from "~/modules/blog/components/blog-row";
import { useDragScroll } from "~/modules/blog/hooks/use-drag-scroll";
import type { BlogListItem, BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type BlogFeedItemProps = {
  post: BlogListItem;
  communityLogos: BlogListLoaderData["communityLogos"];
  /** The one at the top of the page. Its cover should not wait. */
  isFirst: boolean;
};

export function BlogFeedItem({ post, communityLogos, isFirst }: BlogFeedItemProps) {
  const path = Routes.blog.detail(post.slug, post.language);
  const isOpeningOrClosing = useViewTransitionState(path);
  const photos = [post.cover, ...post.photos];
  const isStrip = photos.length > 1;
  const stripRef = useRef<HTMLDivElement>(null);
  useDragScroll(stripRef);

  return (
    <article>
      <BlogRow
        margin={
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted-foreground md:sticky md:top-28 md:flex-col md:flex-nowrap">
            <BlogDate date={post.eventDate} language={post.language} />
            <div className="w-full">
              <BlogCommunityLink community={post.community} logos={communityLogos} />
            </div>
          </div>
        }
      >
        <div ref={stripRef} className={cn("mb-5", isStrip && stripClassName)}>
          {/* The title below is the same link, so keyboards and screen readers get it once. */}
          <Link
            to={path}
            prefetch="intent"
            viewTransition
            tabIndex={-1}
            aria-hidden
            className={isStrip ? "flex w-max gap-2" : "block"}
          >
            {photos.map((photo, index) => (
              <BlogImage
                key={photo.src}
                photo={photo}
                isFirst={isFirst && index === 0}
                isDecorative
                className={isStrip ? stripPhotoClassName : singlePhotoClassName}
                style={
                  isOpeningOrClosing && index === 0
                    ? { viewTransitionName: COVER_TRANSITION_NAME }
                    : undefined
                }
              />
            ))}
          </Link>
        </div>
        <Link
          to={path}
          prefetch="intent"
          viewTransition
          className={cn(
            "group block max-w-[600px] rounded-md text-lg leading-snug outline-none md:text-xl md:leading-snug",
            "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4",
          )}
        >
          <h2 className="text-balance font-semibold">{post.title}</h2>
          <p className="mt-1 text-pretty text-muted-foreground transition-colors duration-150 pointer-fine:group-hover:text-foreground">
            {post.shortSummary}
          </p>
        </Link>
      </BlogRow>
    </article>
  );
}

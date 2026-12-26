import { Link, useViewTransitionState } from "react-router";
import { BlogDate } from "~/modules/blog/components/blog-date";
import { BlogImage } from "~/modules/blog/components/blog-image";
import {
  COVER_TRANSITION_NAME,
  singlePhotoClassName,
  stripClassName,
  stripPhotoClassName,
} from "~/modules/blog/components/blog-strip-class-names";
import { BlogRow } from "~/modules/blog/components/blog-row";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type { BlogListItem } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type BlogFeedItemProps = {
  post: BlogListItem;
  /** The one at the top of the page. Its cover should not wait. */
  isFirst: boolean;
  showCategory: boolean;
};

export function BlogFeedItem({ post, isFirst, showCategory }: BlogFeedItemProps) {
  const path = Routes.blog.detail(post.slug, post.language);
  const isOpeningOrClosing = useViewTransitionState(path);
  const labels = BLOG_LABELS[post.language];
  const photos = post.cover ? [post.cover, ...post.photos] : [];
  const isStrip = photos.length > 1;

  return (
    <article>
      <BlogRow
        margin={
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted-foreground md:sticky md:top-28 md:flex-col md:flex-nowrap">
            <BlogDate date={post.date} language={post.language} />
            {post.isDraft && <p className="text-primary">{labels.draft}</p>}
            {(showCategory || post.community) && (
              <div className="flex w-full flex-wrap gap-x-1.5 md:flex-col md:gap-y-1">
                {showCategory && <p>{labels.categories[post.category]}</p>}
                {post.community && (
                  <p className={cn(showCategory && "max-md:before:mr-1.5 max-md:before:content-['·']")}>
                    {post.community.name}
                  </p>
                )}
              </div>
            )}
          </div>
        }
      >
        {photos.length > 0 && (
          <div className={cn("mb-5", isStrip && stripClassName)}>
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
        )}
        <Link
          to={path}
          prefetch="intent"
          viewTransition
          className={cn(
            "group block max-w-[600px] rounded-md text-lg leading-snug outline-none md:text-xl md:leading-snug",
            "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4",
          )}
        >
          <h2
            className={cn(
              "text-balance font-semibold",
              // Without a photo, the title is what the eye lands on.
              photos.length === 0 &&
                "text-[28px] leading-tight tracking-tight md:text-[40px] md:leading-[1.15]",
            )}
          >
            {post.title}
          </h2>
          <p
            className={cn(
              "text-pretty text-muted-foreground transition-colors duration-150 pointer-fine:group-hover:text-foreground",
              photos.length === 0 ? "mt-3" : "mt-1",
            )}
          >
            {post.shortSummary}
          </p>
        </Link>
      </BlogRow>
    </article>
  );
}

import type { ReactNode } from "react";
import { Link } from "react-router";
import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import { parseBlogBody } from "~/modules/blog/model/blog-body";
import { BLOG_LABELS, formatBlogDate } from "~/modules/blog/model/blog-labels";
import type { BlogArticle } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-x-4 py-3 first:pt-0 last:pb-0">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="text-pretty">{children}</dd>
    </div>
  );
}

/** What the event was, for a reader who comes from a search and knows neither it nor the community. */
export function BlogEventFacts({ post }: { post: BlogArticle }) {
  const labels = BLOG_LABELS[post.language];
  const eventName = post.eventName ?? (post.eventSlug && labels.eventPage);

  return (
    <div className="space-y-6 text-[17px] leading-7">
      {post.aboutEvent && (
        <div className="space-y-4">
          {parseBlogBody(post.aboutEvent).map(({ text }) => (
            <p key={text} className="text-pretty">
              {text}
            </p>
          ))}
        </div>
      )}
      <dl className="divide-y">
        {eventName && (
          <Fact name={labels.event}>
            {post.eventSlug ? (
              <Link
                to={Routes.community.event(post.community.slug, post.eventSlug)}
                className={blogLinkClassName}
              >
                {eventName}
              </Link>
            ) : (
              eventName
            )}
          </Fact>
        )}
        <Fact name={labels.date}>
          <time dateTime={post.eventDate}>{formatBlogDate(post.eventDate, post.language)}</time>
        </Fact>
        <Fact name={labels.place}>{post.place}</Fact>
        <Fact name={labels.organizer}>
          <Link to={Routes.community.detail(post.community.slug)} className={blogLinkClassName}>
            {post.community.name}
          </Link>
        </Fact>
      </dl>
    </div>
  );
}

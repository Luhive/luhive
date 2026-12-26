import { Link } from "react-router";
import { BlogImage } from "~/modules/blog/components/blog-image";
import { BLOG_LABELS, formatBlogDate } from "~/modules/blog/model/blog-labels";
import type { BlogListItem } from "~/modules/blog/model/blog.types";
import { Badge } from "~/shared/components/ui/badge";
import { Routes } from "~/shared/lib/routing/routes";

/** A post below a section heading, on the hub. Without a photo, its title takes that place. */
export function BlogCard({ post }: { post: BlogListItem }) {
  const labels = BLOG_LABELS[post.language];

  return (
    <Link
      to={Routes.blog.detail(post.slug, post.language)}
      prefetch="intent"
      lang={post.language}
      hrefLang={post.language}
      className="group flex min-w-0 flex-col gap-4 rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4"
    >
      {post.cover ? (
        <div className="overflow-hidden rounded-2xl">
          <BlogImage
            photo={post.cover}
            isDecorative
            className="aspect-[3/2] w-full object-cover transition-transform duration-300 ease-out-strong group-hover:scale-[1.02]"
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-col justify-end rounded-2xl bg-muted p-6 sm:aspect-[3/2]">
          <h3 className="text-balance text-2xl font-semibold leading-tight tracking-tight text-foreground">
            {post.title}
          </h3>
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          {post.isDraft && <Badge variant="outline">{labels.draft}</Badge>}
          <span>{labels.categories[post.category]}</span>
          <span aria-hidden>·</span>
          <time dateTime={post.date}>{formatBlogDate(post.date, post.language)}</time>
        </p>
        {post.cover && (
          <h3 className="text-balance text-xl font-semibold leading-snug text-foreground">
            {post.title}
          </h3>
        )}
        <p className="text-pretty text-[15px] leading-relaxed text-muted-foreground">
          {post.shortSummary}
        </p>
      </div>
    </Link>
  );
}

import { Link } from "react-router";
import { BlogFeedItem } from "~/modules/blog/components/blog-feed-item";
import { BlogLanguageSwitch } from "~/modules/blog/components/blog-language-switch";
import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import { BlogRow } from "~/modules/blog/components/blog-row";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import { BLOG_NAME, BLOG_TAGLINE } from "~/modules/blog/model/blog-name";
import type { BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";

/** A feed of posts. Inter, because Manrope has no capital Ə. */
export function BlogList({ language, languages, posts }: BlogListLoaderData) {
  const labels = BLOG_LABELS[language];

  return (
    <div className="space-y-16 pt-6 font-inter md:space-y-28 md:pt-14">
      <BlogRow>
        <header className="text-2xl font-medium leading-snug tracking-tight md:text-3xl md:leading-snug">
          <div className="flex items-start justify-between gap-6">
            <h1 lang="en">{BLOG_NAME}</h1>
            <BlogLanguageSwitch language={language} languages={languages} />
          </div>
          <p className="max-w-[600px] text-pretty text-muted-foreground">
            {BLOG_TAGLINE[language]}
          </p>
        </header>
      </BlogRow>

      {posts.map((post, index) => (
        <BlogFeedItem key={post.slug} post={post} isFirst={index === 0} />
      ))}

      {posts.length === 0 && (
        <BlogRow>
          <div className="space-y-1 text-lg leading-snug">
            <h2 className="font-semibold">{labels.emptyTitle}</h2>
            <p className="text-muted-foreground">{labels.emptyText}</p>
            <Link to={Routes.hub} className={blogLinkClassName}>
              {labels.seeEvents}
            </Link>
          </div>
        </BlogRow>
      )}
    </div>
  );
}

import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { BlogBody } from "~/modules/blog/components/blog-body";
import { BlogDate } from "~/modules/blog/components/blog-date";
import { BlogGallery } from "~/modules/blog/components/blog-gallery";
import { BlogLanguageSwitch } from "~/modules/blog/components/blog-language-switch";
import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import { BlogNextStep } from "~/modules/blog/components/blog-next-step";
import { BlogRow, BlogSection } from "~/modules/blog/components/blog-row";
import { BlogSpeakers } from "~/modules/blog/components/blog-speakers";
import { BlogTakeaways } from "~/modules/blog/components/blog-takeaways";
import { BLOG_LABELS, formatBlogDate } from "~/modules/blog/model/blog-labels";
import type { BlogDetailLoaderData } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";

/** A post of the feed, opened. Inter, because Manrope has no capital Ə. */
export function BlogPostPage({ post, nextEvent }: BlogDetailLoaderData) {
  const labels = BLOG_LABELS[post.language];
  const isRecap = post.category === "recap";

  return (
    <article className="space-y-10 pt-4 font-inter md:space-y-14 md:pt-8">
      <div className="flex items-start justify-between gap-6">
        <Link
          to={Routes.blog.list(post.language)}
          viewTransition
          className="-ml-1 flex h-9 items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {labels.blog}
        </Link>
        <BlogLanguageSwitch language={post.language} languages={post.languages} slug={post.slug} />
      </div>

      <BlogRow
        margin={
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted-foreground md:flex-col">
            <BlogDate date={post.date} language={post.language} />
            <p>{isRecap ? labels.eventDate : labels.published}</p>
            {post.isDraft && <p className="text-primary">{labels.draft}</p>}
          </div>
        }
      >
        <header className="max-w-[640px] text-3xl leading-tight tracking-tight md:text-[40px] md:leading-[1.15]">
          <h1 className="text-balance font-semibold">{post.title}</h1>
          <p className="mt-3 text-base leading-snug tracking-normal text-muted-foreground">
            <Link
              to={Routes.blog.list(post.language, post.category)}
              className={blogLinkClassName}
            >
              {labels.categories[post.category]}
            </Link>
            {post.community && (
              <>
                {" · "}
                <Link
                  to={Routes.community.detail(post.community.slug)}
                  className={blogLinkClassName}
                >
                  {post.community.name}
                </Link>
              </>
            )}
            {post.place && ` · ${post.place}`}
          </p>
        </header>
      </BlogRow>

      {post.cover && (
        <BlogRow>
          <BlogGallery photos={[post.cover, ...post.photos]} language={post.language} />
        </BlogRow>
      )}

      <BlogRow>
        <p className="max-w-[600px] text-pretty text-xl font-medium leading-relaxed">
          {post.summary}
        </p>
      </BlogRow>

      {post.speakers.length > 0 && (
        <BlogSection title={labels.speakers(post.speakers.length)}>
          <BlogSpeakers speakers={post.speakers} />
        </BlogSection>
      )}
      {post.takeaways.length > 0 && (
        <BlogSection title={labels.takeaways}>
          <BlogTakeaways takeaways={post.takeaways} />
        </BlogSection>
      )}
      {post.body && (
        <BlogRow>
          <BlogBody body={post.body} />
        </BlogRow>
      )}
      {post.fromTheRoom && (
        <BlogSection title={labels.fromTheRoom}>
          <p className="text-pretty text-2xl font-medium leading-snug tracking-tight md:-mt-1">
            {post.fromTheRoom}
          </p>
        </BlogSection>
      )}
      <BlogSection title={labels.author}>
        <div className="text-[17px] leading-7">
          <p>{post.author}</p>
          {/* The large date of the others already is this one. */}
          {isRecap && post.publishedOn && (
            <p className="text-muted-foreground">
              {labels.published}:{" "}
              <time dateTime={post.publishedOn}>
                {formatBlogDate(post.publishedOn, post.language)}
              </time>
            </p>
          )}
          {post.community && post.eventSlug && (
            <Link
              to={Routes.community.event(post.community.slug, post.eventSlug)}
              className={blogLinkClassName}
            >
              {labels.eventPage}
            </Link>
          )}
        </div>
      </BlogSection>

      <BlogRow>
        <BlogNextStep post={post} nextEvent={nextEvent} />
      </BlogRow>
    </article>
  );
}

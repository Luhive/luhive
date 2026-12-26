import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { BlogBody } from "~/modules/blog/components/blog-body";
import { BlogCommunityLink } from "~/modules/blog/components/blog-community-link";
import { BlogDate } from "~/modules/blog/components/blog-date";
import { BlogEventFacts } from "~/modules/blog/components/blog-event-facts";
import { BlogGallery } from "~/modules/blog/components/blog-gallery";
import { BlogLanguageSwitch } from "~/modules/blog/components/blog-language-switch";
import { BlogNextStep } from "~/modules/blog/components/blog-next-step";
import { BlogRow, BlogSection } from "~/modules/blog/components/blog-row";
import { BlogSpeakers } from "~/modules/blog/components/blog-speakers";
import { BlogTakeaways } from "~/modules/blog/components/blog-takeaways";
import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import { findAuthorProfile } from "~/modules/blog/model/blog-authors";
import { BLOG_LABELS, formatBlogDate } from "~/modules/blog/model/blog-labels";
import type { BlogDetailLoaderData } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";

/** A post of the feed, opened. Inter, because Manrope has no capital Ə. */
export function BlogPostPage({ post, communityLogos, nextEvent }: BlogDetailLoaderData) {
  const labels = BLOG_LABELS[post.language];
  const authorProfile = findAuthorProfile(post.author);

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

      <BlogRow margin={<BlogDate date={post.eventDate} language={post.language} />}>
        <header className="max-w-[640px] text-3xl leading-tight tracking-tight md:text-[40px] md:leading-[1.15]">
          <h1 className="text-balance font-semibold">{post.title}</h1>
          <p className="mt-3 text-base leading-snug tracking-normal text-muted-foreground">
            <BlogCommunityLink
              community={post.community}
              logos={communityLogos}
              className="align-middle text-foreground"
            />
            {" · "}
            {post.place}
          </p>
        </header>
      </BlogRow>

      <BlogRow>
        <BlogGallery photos={[post.cover, ...post.photos]} language={post.language} />
      </BlogRow>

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
      <BlogSection title={labels.aboutEvent}>
        <BlogEventFacts post={post} />
      </BlogSection>
      <BlogSection title={labels.author}>
        <div className="text-[17px] leading-7">
          <p>
            {authorProfile ? (
              <a href={authorProfile} target="_blank" rel="noopener" className={blogLinkClassName}>
                {post.author}
              </a>
            ) : (
              post.author
            )}
          </p>
          {post.publishedOn && (
            <p className="text-muted-foreground">
              {labels.published}:{" "}
              <time dateTime={post.publishedOn}>
                {formatBlogDate(post.publishedOn, post.language)}
              </time>
            </p>
          )}
        </div>
      </BlogSection>

      <BlogRow>
        <BlogNextStep post={post} nextEvent={nextEvent} />
      </BlogRow>
    </article>
  );
}

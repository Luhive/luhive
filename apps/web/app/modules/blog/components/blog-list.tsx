import { Link } from "react-router";
import { BlogFeedItem } from "~/modules/blog/components/blog-feed-item";
import { BlogLanguageSwitch } from "~/modules/blog/components/blog-language-switch";
import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import { BlogRow } from "~/modules/blog/components/blog-row";
import { EventCalendar } from "~/modules/blog/components/event-calendar";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type { BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { Newsletter } from "~/modules/newsletter/components/newsletter";
import { Routes } from "~/shared/lib/routing/routes";

/** A feed of posts. Inter, because Manrope has no capital Ə. */
export function BlogList({
  language,
  languages,
  posts,
  communityLogos,
  isNewsletterOpen,
}: BlogListLoaderData) {
  const labels = BLOG_LABELS[language];

  return (
    <div className="space-y-16 pt-6 font-inter md:space-y-28 md:pt-14">
      <BlogRow>
        <header className="text-2xl font-medium leading-snug tracking-tight md:text-3xl md:leading-snug">
          <div className="flex items-start justify-between gap-6">
            <div className="relative">
              {/* In the margin on wide screens, so that the title stays in line with the text below. */}
              <EventCalendar className="-my-2 mr-2 inline-block h-9 align-middle md:absolute md:right-full md:top-0 md:-my-0.5 md:mr-3 md:h-11" />
              <h1 className="inline">{labels.listTitle}</h1>
            </div>
            <BlogLanguageSwitch language={language} languages={languages} />
          </div>
          <p className="max-w-[600px] text-pretty text-muted-foreground">
            {labels.listDescription}
          </p>
        </header>
      </BlogRow>

      {posts.map((post, index) => (
        <BlogFeedItem
          key={post.slug}
          post={post}
          communityLogos={communityLogos}
          isFirst={index === 0}
        />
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

      {isNewsletterOpen && <Newsletter language={language} />}
    </div>
  );
}

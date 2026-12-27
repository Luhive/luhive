import { findAuthorProfile } from "~/modules/blog/model/blog-authors";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type { BlogArticle, BlogLanguage, BlogListItem } from "~/modules/blog/model/blog.types";
import {
  toCommunityOrganizationId,
  toCommunityUrl,
} from "~/modules/community/model/community-seo";
import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";
import type { SitemapAlternate } from "~/shared/lib/seo/sitemap-xml";

const PUBLISHER = {
  "@type": "Organization",
  "@id": `${LUHIVE_ORIGIN}/#organization`,
  name: "Luhive",
  url: `${LUHIVE_ORIGIN}/`,
  logo: `${LUHIVE_ORIGIN}/brand/luhive-logo.png`,
};

/** The address of one post, or of the list without a slug. */
export function toBlogUrl(language: BlogLanguage, slug?: string) {
  const path = slug ? Routes.blog.detail(slug, language) : Routes.blog.list(language);
  return `${LUHIVE_ORIGIN}${path}`;
}

/** The RSS feed of one language. */
export function toBlogFeedUrl(language: BlogLanguage) {
  return `${toBlogUrl(language)}/rss.xml`;
}

/** The event's own page. Null when the event was not run on Luhive. */
export function toBlogEventUrl({ community, eventSlug }: Pick<BlogArticle, "community" | "eventSlug">) {
  return eventSlug
    ? `${LUHIVE_ORIGIN}${Routes.community.event(community.slug, eventSlug)}`
    : null;
}

/** The share image of one post, or of the list without a slug. A change gives it a new address. */
export function toBlogShareImageUrl(
  language: BlogLanguage,
  lastModifiedOn: string | null,
  slug?: string,
) {
  const path = slug ? `${language}/${slug}` : language;
  const version = lastModifiedOn ? `?v=${lastModifiedOn}` : "";
  return `${LUHIVE_ORIGIN}/api/og/blog/${path}${version}`;
}

/** The same page in each language, for `hreflang`. Empty with only one language. */
export function listBlogAlternates(languages: BlogLanguage[], slug?: string): SitemapAlternate[] {
  if (languages.length < 2) return [];
  return [
    ...languages.map((language) => ({ hrefLang: language, href: toBlogUrl(language, slug) })),
    { hrefLang: "x-default", href: toBlogUrl("en", slug) },
  ];
}

/** The list, with the address of every post in it. */
export function buildBlogNode(language: BlogLanguage, posts: BlogListItem[]) {
  const url = toBlogUrl(language);
  const { listTitle, listDescription } = BLOG_LABELS[language];
  return {
    "@type": "Blog",
    "@id": `${url}#blog`,
    url,
    name: listTitle,
    description: listDescription,
    inLanguage: language,
    publisher: PUBLISHER,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      "@id": `${toBlogUrl(language, post.slug)}#article`,
      url: toBlogUrl(language, post.slug),
      headline: post.title,
      description: post.shortSummary,
      image: `${LUHIVE_ORIGIN}${post.cover.src}`,
      ...(post.lastModifiedOn && { dateModified: post.lastModifiedOn }),
    })),
  };
}

export function buildBlogBreadcrumbNode(post: BlogArticle) {
  const steps = [
    { name: BLOG_LABELS[post.language].listTitle, item: toBlogUrl(post.language) },
    { name: post.title, item: toBlogUrl(post.language, post.slug) },
  ];
  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...step,
    })),
  };
}

type BlogSpeaker = BlogArticle["speakers"][number];

function buildSpeakerNode({ name, role, linkedin }: BlogSpeaker) {
  return {
    "@type": "Person",
    name,
    ...(role && { description: role }),
    ...(linkedin && { sameAs: linkedin }),
  };
}

/** Only what the page shows. */
export function buildBlogPostNode(post: BlogArticle) {
  const { community } = post;
  const url = toBlogUrl(post.language, post.slug);
  const eventUrl = toBlogEventUrl(post);
  const authorProfile = findAuthorProfile(post.author);
  const organizerId = toCommunityOrganizationId(community.slug);
  const speakers = post.speakers.map(buildSpeakerNode);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    isPartOf: {
      "@type": "Blog",
      "@id": `${toBlogUrl(post.language)}#blog`,
      name: BLOG_LABELS[post.language].listTitle,
    },
    headline: post.title,
    description: post.searchDescription,
    inLanguage: post.language,
    image: [post.cover, ...post.photos].map(({ src }) => `${LUHIVE_ORIGIN}${src}`),
    ...(post.publishedOn && { datePublished: post.publishedOn }),
    ...(post.lastModifiedOn && { dateModified: post.lastModifiedOn }),
    author: {
      "@type": "Person",
      name: post.author,
      ...(authorProfile && { url: authorProfile, sameAs: authorProfile }),
    },
    publisher: PUBLISHER,
    contentLocation: { "@type": "Place", name: post.place },
    about: [
      {
        "@type": "Organization",
        "@id": organizerId,
        name: community.name,
        url: toCommunityUrl(community.slug),
      },
      // The event's own page says more about it, under this same id.
      ...(eventUrl
        ? [
            {
              "@type": "Event",
              "@id": `${eventUrl}#event`,
              name: post.eventName ?? post.title,
              url: eventUrl,
              description: post.shortSummary,
              image: `${LUHIVE_ORIGIN}${post.cover.src}`,
              startDate: post.eventDate,
              // Google has no status for a finished event: it stays "scheduled".
              eventStatus: "https://schema.org/EventScheduled",
              location: { "@type": "Place", name: post.place, address: post.place },
              organizer: { "@id": organizerId },
              ...(speakers.length > 0 && { performer: speakers }),
            },
          ]
        : []),
    ],
    ...(speakers.length > 0 && { mentions: speakers }),
  };
}

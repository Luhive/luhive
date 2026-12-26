import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type { BlogArticle, BlogLanguage } from "~/modules/blog/model/blog.types";
import {
  toCommunityOrganizationId,
  toCommunityUrl,
} from "~/modules/community/model/community-seo";
import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";
import type { SitemapAlternate } from "~/shared/lib/seo/sitemap-xml";

const PUBLISHER = {
  "@type": "Organization",
  name: "Luhive",
  url: `${LUHIVE_ORIGIN}/`,
  logo: `${LUHIVE_ORIGIN}/brand/luhive-logo.png`,
};

/** The address of one post, or of the list without a slug. */
export function toBlogUrl(language: BlogLanguage, slug?: string) {
  const path = slug ? Routes.blog.detail(slug, language) : Routes.blog.list(language);
  return `${LUHIVE_ORIGIN}${path}`;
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

export function buildBlogNode(language: BlogLanguage) {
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
  };
}

/** Only what the page shows. */
export function buildBlogPostNode(post: BlogArticle) {
  const { community } = post;
  const url = toBlogUrl(post.language, post.slug);
  const eventUrl =
    post.eventSlug &&
    `${LUHIVE_ORIGIN}${Routes.community.event(community.slug, post.eventSlug)}`;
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
    author: { "@type": "Person", name: post.author },
    publisher: PUBLISHER,
    contentLocation: { "@type": "Place", name: post.place },
    about: [
      {
        "@type": "Organization",
        "@id": toCommunityOrganizationId(community.slug),
        name: community.name,
        url: toCommunityUrl(community.slug),
      },
      // The event's own page describes it, under this same id.
      ...(eventUrl ? [{ "@id": `${eventUrl}#event` }] : []),
    ],
    ...(post.speakers.length > 0 && {
      mentions: post.speakers.map(({ name, role, linkedin }) => ({
        "@type": "Person",
        name,
        ...(role && { description: role }),
        ...(linkedin && { sameAs: linkedin }),
      })),
    }),
  };
}

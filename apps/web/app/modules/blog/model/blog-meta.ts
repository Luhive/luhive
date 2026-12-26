import type { MetaDescriptor } from "react-router";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import { BLOG_PAGE_TITLE, BLOG_TAGLINE } from "~/modules/blog/model/blog-name";
import {
  buildBlogNode,
  buildBlogPostNode,
  listBlogAlternates,
  toBlogUrl,
} from "~/modules/blog/model/blog-seo";
import type {
  BlogArticle,
  BlogLanguage,
  BlogListLoaderData,
  BlogPhoto,
} from "~/modules/blog/model/blog.types";
import { LUHIVE_ORIGIN, toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

const OG_LOCALES: Record<BlogLanguage, string> = { en: "en_US", az: "az_AZ" };

/** For a page without a photo of its own. */
const LUHIVE_SHARE_IMAGE = {
  src: "/ogimage.png",
  type: "image/png",
  width: 1200,
  height: 630,
  alt: "Luhive",
};

const NO_INDEX: MetaDescriptor = { name: "robots", content: "noindex" };

type PageTagsInput = {
  language: BlogLanguage;
  languages: BlogLanguage[];
  slug?: string;
  title: string;
  /** For the browser tab and search results. `title` is for share previews. */
  pageTitle: string;
  description: string;
  type: "website" | "article";
  cover: BlogPhoto | null;
};

function buildPageTags({
  language,
  languages,
  slug,
  title,
  pageTitle,
  description,
  type,
  cover,
}: PageTagsInput): MetaDescriptor[] {
  const url = toBlogUrl(language, slug);
  const image = cover ? { ...cover, type: "image/jpeg" } : LUHIVE_SHARE_IMAGE;
  const imageUrl = `${LUHIVE_ORIGIN}${image.src}`;
  return [
    { title: pageTitle },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...listBlogAlternates(languages, slug).map((alternate) => ({
      tagName: "link" as const,
      rel: "alternate",
      ...alternate,
    })),
    { property: "og:type", content: type },
    { property: "og:site_name", content: "Luhive" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:locale", content: OG_LOCALES[language] },
    ...languages
      .filter((other) => other !== language)
      .map((other) => ({ property: "og:locale:alternate", content: OG_LOCALES[other] })),
    { property: "og:image", content: imageUrl },
    { property: "og:image:type", content: image.type },
    { property: "og:image:width", content: String(image.width) },
    { property: "og:image:height", content: String(image.height) },
    { property: "og:image:alt", content: image.alt },
    { name: "twitter:image", content: imageUrl },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
}

export function blogListMeta({ data }: { data?: BlogListLoaderData }): MetaDescriptor[] {
  if (!data) return [{ title: "Luhive" }];
  const { language, languages, posts } = data;
  const published = posts.filter(({ isDraft }) => !isDraft);
  return [
    // The address never has the filter: a category is not a page of its own.
    ...buildPageTags({
      language,
      languages,
      title: BLOG_PAGE_TITLE,
      pageTitle: BLOG_PAGE_TITLE,
      description: BLOG_TAGLINE[language],
      type: "website",
      cover: published.find(({ cover }) => cover)?.cover ?? null,
    }),
    // An empty list has nothing to find.
    ...(published.length === 0 ? [NO_INDEX] : []),
    toStructuredDataTag(buildBlogNode(language)),
  ];
}

export function blogPostMeta({ data }: { data?: { post: BlogArticle } }): MetaDescriptor[] {
  if (!data) return [{ title: "Post not found - Luhive" }, NO_INDEX];
  const { post } = data;
  return [
    ...buildPageTags({
      language: post.language,
      languages: post.languages,
      slug: post.slug,
      title: post.title,
      pageTitle: `${post.title} - Luhive`,
      description: post.shortSummary,
      type: "article",
      cover: post.cover,
    }),
    ...(post.publishedOn
      ? [{ property: "article:published_time", content: post.publishedOn }]
      : []),
    ...(post.lastModifiedOn
      ? [{ property: "article:modified_time", content: post.lastModifiedOn }]
      : []),
    { property: "article:section", content: BLOG_LABELS[post.language].categories[post.category] },
    ...(post.isDraft ? [NO_INDEX] : []),
    toStructuredDataTag(buildBlogPostNode(post)),
  ];
}

import type { MetaDescriptor } from "react-router";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import {
  buildBlogBreadcrumbNode,
  buildBlogNode,
  buildBlogPostNode,
  listBlogAlternates,
  toBlogFeedUrl,
  toBlogShareImageUrl,
  toBlogUrl,
} from "~/modules/blog/model/blog-seo";
import type {
  BlogArticle,
  BlogLanguage,
  BlogListLoaderData,
} from "~/modules/blog/model/blog.types";
import { toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

const OG_LOCALES: Record<BlogLanguage, string> = { en: "en_US", az: "az_AZ" };

const NO_INDEX: MetaDescriptor = { name: "robots", content: "noindex" };

type PageTagsInput = {
  language: BlogLanguage;
  languages: BlogLanguage[];
  slug?: string;
  title: string;
  description: string;
  type: "website" | "article";
  imageUrl: string;
};

function buildPageTags({
  language,
  languages,
  slug,
  title,
  description,
  type,
  imageUrl,
}: PageTagsInput): MetaDescriptor[] {
  const url = toBlogUrl(language, slug);
  return [
    { title: `${title} - Luhive` },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...listBlogAlternates(languages, slug).map((alternate) => ({
      tagName: "link" as const,
      rel: "alternate",
      ...alternate,
    })),
    {
      tagName: "link",
      rel: "alternate",
      type: "application/rss+xml",
      title: `${BLOG_LABELS[language].listTitle} - Luhive`,
      href: toBlogFeedUrl(language),
    },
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
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: title },
    { name: "twitter:image", content: imageUrl },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
}

export function blogListMeta({ data }: { data?: BlogListLoaderData }): MetaDescriptor[] {
  if (!data) return [{ title: "Luhive" }];
  const { language, languages, posts } = data;
  const labels = BLOG_LABELS[language];
  const published = posts.filter(({ isDraft }) => !isDraft);
  const lastModifiedOn =
    published.flatMap((post) => post.lastModifiedOn ?? []).sort().at(-1) ?? null;
  return [
    ...buildPageTags({
      language,
      languages,
      title: labels.listTitle,
      description: labels.listDescription,
      type: "website",
      imageUrl: toBlogShareImageUrl(language, lastModifiedOn),
    }),
    // An empty list has nothing to find.
    ...(published.length === 0 ? [NO_INDEX] : []),
    toStructuredDataTag(buildBlogNode(language, published)),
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
      description: post.searchDescription,
      type: "article",
      imageUrl: toBlogShareImageUrl(post.language, post.lastModifiedOn, post.slug),
    }),
    {
      tagName: "link",
      rel: "alternate",
      type: "text/markdown",
      href: `${toBlogUrl(post.language, post.slug)}.md`,
    },
    ...(post.publishedOn
      ? [{ property: "article:published_time", content: post.publishedOn }]
      : []),
    ...(post.lastModifiedOn
      ? [{ property: "article:modified_time", content: post.lastModifiedOn }]
      : []),
    ...(post.isDraft ? [NO_INDEX] : []),
    toStructuredDataTag(buildBlogPostNode(post), buildBlogBreadcrumbNode(post)),
  ];
}

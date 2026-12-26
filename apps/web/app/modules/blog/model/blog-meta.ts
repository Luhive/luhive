import type { MetaDescriptor } from "react-router";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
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

const NO_INDEX: MetaDescriptor = { name: "robots", content: "noindex" };

type PageTagsInput = {
  language: BlogLanguage;
  languages: BlogLanguage[];
  slug?: string;
  title: string;
  description: string;
  type: "website" | "article";
  image?: BlogPhoto;
};

function buildPageTags({
  language,
  languages,
  slug,
  title,
  description,
  type,
  image,
}: PageTagsInput): MetaDescriptor[] {
  const url = toBlogUrl(language, slug);
  const imageUrl = image && `${LUHIVE_ORIGIN}${image.src}`;
  return [
    { title: `${title} - Luhive` },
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
    ...(image && imageUrl
      ? [
          { property: "og:image", content: imageUrl },
          { property: "og:image:type", content: "image/jpeg" },
          { property: "og:image:width", content: String(image.width) },
          { property: "og:image:height", content: String(image.height) },
          { property: "og:image:alt", content: image.alt },
          { name: "twitter:image", content: imageUrl },
        ]
      : []),
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
}

export function blogListMeta({ data }: { data?: BlogListLoaderData }): MetaDescriptor[] {
  if (!data) return [{ title: "Luhive" }];
  const { language, languages, posts } = data;
  const labels = BLOG_LABELS[language];
  const published = posts.filter(({ isDraft }) => !isDraft);
  return [
    ...buildPageTags({
      language,
      languages,
      title: labels.listTitle,
      description: labels.listDescription,
      type: "website",
      image: published[0]?.cover,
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
      description: post.shortSummary,
      type: "article",
      image: post.cover,
    }),
    ...(post.publishedOn
      ? [{ property: "article:published_time", content: post.publishedOn }]
      : []),
    ...(post.lastModifiedOn
      ? [{ property: "article:modified_time", content: post.lastModifiedOn }]
      : []),
    ...(post.isDraft ? [NO_INDEX] : []),
    toStructuredDataTag(buildBlogPostNode(post)),
  ];
}

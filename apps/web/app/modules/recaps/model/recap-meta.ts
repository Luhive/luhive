import type { MetaDescriptor } from "react-router";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import { buildRecapNode, listRecapAlternates, toRecapUrl } from "~/modules/recaps/model/recap-seo";
import type {
  RecapArticle,
  RecapLanguage,
  RecapListLoaderData,
  RecapPhoto,
} from "~/modules/recaps/model/recap.types";
import { LUHIVE_ORIGIN, toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

const OG_LOCALES: Record<RecapLanguage, string> = { en: "en_US", az: "az_AZ" };

const NO_INDEX: MetaDescriptor = { name: "robots", content: "noindex" };

type PageTagsInput = {
  language: RecapLanguage;
  languages: RecapLanguage[];
  slug?: string;
  title: string;
  description: string;
  type: "website" | "article";
  image?: RecapPhoto;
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
  const url = toRecapUrl(language, slug);
  const imageUrl = image && `${LUHIVE_ORIGIN}${image.src}`;
  return [
    { title: `${title} - Luhive` },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...listRecapAlternates(languages, slug).map((alternate) => ({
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

export function recapListMeta({ data }: { data?: RecapListLoaderData }): MetaDescriptor[] {
  if (!data) return [{ title: "Luhive" }];
  const { language, languages, recaps } = data;
  const labels = RECAP_LABELS[language];
  const published = recaps.filter(({ isDraft }) => !isDraft);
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
  ];
}

export function recapDetailMeta({ data }: { data?: { recap: RecapArticle } }): MetaDescriptor[] {
  if (!data) return [{ title: "Recap not found - Luhive" }, NO_INDEX];
  const { recap } = data;
  return [
    ...buildPageTags({
      language: recap.language,
      languages: recap.languages,
      slug: recap.slug,
      title: recap.title,
      description: recap.shortSummary,
      type: "article",
      image: recap.cover,
    }),
    ...(recap.publishedOn
      ? [{ property: "article:published_time", content: recap.publishedOn }]
      : []),
    ...(recap.lastModifiedOn
      ? [{ property: "article:modified_time", content: recap.lastModifiedOn }]
      : []),
    ...(recap.isDraft ? [NO_INDEX] : []),
    toStructuredDataTag(buildRecapNode(recap)),
  ];
}

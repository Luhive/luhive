import type { MetaDescriptor } from "react-router";
import { type ClubContent, FALLBACK_LANGUAGE } from "~/modules/club-site/model/club-content";
import {
  listClubHomeAlternates,
  toClubHomeUrl,
} from "~/modules/club-site/model/club-seo";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { buildClubNodes } from "~/modules/club-site/model/club-structured-data";
import { toStructuredDataTag } from "~/shared/lib/seo/seo-tags";

/** The headline can have line breaks for the page, which do not belong in a title. */
function toSingleLine(text: string) {
  return text.replace(/\s+/g, " ");
}

/** With a short name, `name` is a headline, so the club's name comes first. */
function buildTitle({ name, shortName, seo }: ClubContent, communityName: string) {
  if (seo?.title) return seo.title;
  const headline = toSingleLine(name);
  const names = shortName ? [shortName, headline] : [headline, communityName];
  return [...new Set(names)].join(" · ");
}

/** Without a tagline, a club in another language gets its headline instead of an English line. */
function buildDefaultDescription({ name, language = "en" }: ClubContent) {
  const headline = toSingleLine(name);
  return language === "en" ? `Events and membership at ${headline}.` : headline;
}

export type ClubHomeMetaSite = Pick<
  ClubSite,
  "hostname" | "content" | "communityName" | "logoUrl" | "socialLinks" | "defaultLanguage"
>;

export function buildClubHomeMeta(site: ClubHomeMetaSite): MetaDescriptor[] {
  const { content, communityName, logoUrl } = site;
  const url = toClubHomeUrl(site, content.language ?? FALLBACK_LANGUAGE);
  const title = buildTitle(content, communityName);
  const description = content.seo?.description ?? content.tagline ?? buildDefaultDescription(content);
  const imageUrl = content.heroImageUrl ?? logoUrl;

  return [
    { title },
    { name: "description", content: description },
    { name: "robots", content: "index, follow, max-snippet:-1, max-image-preview:large" },
    { tagName: "link", rel: "canonical", href: url },
    ...listClubHomeAlternates(site).map((alternate) => ({
      tagName: "link" as const,
      rel: "alternate",
      ...alternate,
    })),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: content.shortName ?? communityName },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(imageUrl ? [{ property: "og:image", content: imageUrl }] : []),
    { name: "twitter:card", content: content.heroImageUrl ? "summary_large_image" : "summary" },
    toStructuredDataTag(...buildClubNodes({ site, url, description, imageUrl })),
  ];
}

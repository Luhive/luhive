import type { MetaDescriptor } from "react-router";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";

/** The headline can have line breaks for the page, which do not belong in a title. */
function toSingleLine(text: string) {
  return text.replace(/\s+/g, " ");
}

/** With a short name, `name` is a headline, so the club's name comes first. */
function buildTitle({ name, shortName }: ClubContent, communityName: string) {
  const headline = toSingleLine(name);
  const names = shortName ? [shortName, headline] : [headline, communityName];
  return [...new Set(names)].join(" · ");
}

/** Without a tagline, a club in another language gets its headline instead of an English line. */
function buildDefaultDescription({ name, language = "en" }: ClubContent) {
  const headline = toSingleLine(name);
  return language === "en" ? `Events and membership at ${headline}.` : headline;
}

export function buildClubHomeMeta({
  hostname,
  content,
  communityName,
  logoUrl,
}: Pick<ClubSite, "hostname" | "content" | "communityName" | "logoUrl">): MetaDescriptor[] {
  const url = `https://${hostname}/`;
  const title = buildTitle(content, communityName);
  const description = content.tagline ?? buildDefaultDescription(content);
  const imageUrl = content.heroImageUrl ?? logoUrl;

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(imageUrl ? [{ property: "og:image", content: imageUrl }] : []),
    { name: "twitter:card", content: "summary" },
  ];
}

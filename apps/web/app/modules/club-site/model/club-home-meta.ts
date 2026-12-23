import type { MetaDescriptor } from "react-router";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";

export function buildClubHomeMeta({
  hostname,
  content,
  communityName,
  logoUrl,
}: Pick<ClubSite, "hostname" | "content" | "communityName" | "logoUrl">): MetaDescriptor[] {
  const url = `https://${hostname}/`;
  const title =
    communityName === content.name ? content.name : `${content.name} · ${communityName}`;
  const description = content.tagline ?? `Events and membership at ${content.name}.`;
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

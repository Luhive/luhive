import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { toClubOrigin } from "~/modules/club-site/model/club-seo";

/** Points from one node to the club's own, so machines see one organization on every page. */
export function toOrganizationId(hostname: string) {
  return `${toClubOrigin(hostname)}/#organization`;
}

type ClubNodesInput = {
  site: Pick<ClubSite, "hostname" | "communityName" | "logoUrl" | "socialLinks" | "content">;
  url: string;
  description: string;
  imageUrl: string | null;
};

/** Who the club is, and the name Google can show above its results. */
export function buildClubNodes({ site, url, description, imageUrl }: ClubNodesInput) {
  const { hostname, communityName, logoUrl, socialLinks, content } = site;
  const homeUrl = `${toClubOrigin(hostname)}/`;
  const name = content.shortName ?? communityName;
  const otherNames = [...new Set([communityName, ...(content.seo?.alternateNames ?? [])])].filter(
    (otherName) => otherName !== name,
  );

  return [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      url: homeUrl,
      name,
      alternateName: [...otherNames, hostname],
      ...(content.languages && { inLanguage: content.languages }),
      publisher: { "@id": toOrganizationId(hostname) },
    },
    {
      "@type": "Organization",
      "@id": toOrganizationId(hostname),
      name,
      ...(otherNames.length > 0 && { alternateName: otherNames }),
      url: homeUrl,
      description,
      ...(logoUrl && { logo: logoUrl }),
      ...(imageUrl && { image: imageUrl }),
      ...(socialLinks.instagram && { sameAs: [socialLinks.instagram] }),
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      inLanguage: content.language ?? "en",
      isPartOf: { "@id": `${homeUrl}#website` },
      about: { "@id": toOrganizationId(hostname) },
    },
  ];
}

import type { RecapArticle, RecapLanguage } from "~/modules/recaps/model/recap.types";
import {
  toCommunityOrganizationId,
  toCommunityUrl,
} from "~/modules/community/model/community-seo";
import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";
import type { SitemapAlternate } from "~/shared/lib/seo/sitemap-xml";

/** The address of one recap, or of the list without a slug. */
export function toRecapUrl(language: RecapLanguage, slug?: string) {
  const path = slug ? Routes.recaps.detail(slug, language) : Routes.recaps.list(language);
  return `${LUHIVE_ORIGIN}${path}`;
}

/** The same page in each language, for `hreflang`. Empty with only one language. */
export function listRecapAlternates(languages: RecapLanguage[], slug?: string): SitemapAlternate[] {
  if (languages.length < 2) return [];
  return [
    ...languages.map((language) => ({ hrefLang: language, href: toRecapUrl(language, slug) })),
    { hrefLang: "x-default", href: toRecapUrl("en", slug) },
  ];
}

/** Only what the page shows. */
export function buildRecapNode(recap: RecapArticle) {
  const url = toRecapUrl(recap.language, recap.slug);
  const eventUrl =
    recap.eventSlug &&
    `${LUHIVE_ORIGIN}${Routes.community.event(recap.communitySlug, recap.eventSlug)}`;
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: recap.title,
    description: recap.shortSummary,
    inLanguage: recap.language,
    image: [recap.cover, ...recap.photos].map(({ src }) => `${LUHIVE_ORIGIN}${src}`),
    ...(recap.publishedOn && { datePublished: recap.publishedOn }),
    ...(recap.lastModifiedOn && { dateModified: recap.lastModifiedOn }),
    author: { "@type": "Person", name: recap.author },
    publisher: {
      "@type": "Organization",
      name: "Luhive",
      url: `${LUHIVE_ORIGIN}/`,
      logo: `${LUHIVE_ORIGIN}/brand/luhive-logo.png`,
    },
    contentLocation: { "@type": "Place", name: recap.place },
    about: [
      {
        "@type": "Organization",
        "@id": toCommunityOrganizationId(recap.communitySlug),
        name: recap.communityName,
        url: toCommunityUrl(recap.communitySlug),
      },
      // The event's own page describes it, under this same id.
      ...(eventUrl ? [{ "@id": `${eventUrl}#event` }] : []),
    ],
    ...(recap.speakers.length > 0 && {
      mentions: recap.speakers.map(({ name, role }) => ({
        "@type": "Person",
        name,
        ...(role && { description: role }),
      })),
    }),
  };
}

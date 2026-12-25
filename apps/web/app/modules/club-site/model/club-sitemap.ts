import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { listClubHomeAlternates, toClubHomeUrl, toClubOrigin } from "~/modules/club-site/model/club-seo";
import { CLUB_EVENTS_PATH, toClubPath } from "~/modules/club-site/model/club-site-paths";
import { Routes } from "~/shared/lib/routing/routes";

/** A public page of the club. `updatedAt` is null when it is not known. */
export type ClubSitemapEntry = { slugOrId: string; updatedAt: string | null };

type Alternate = { hrefLang: string; href: string };

function escapeXml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildUrlElement(url: string, updatedAt: string | null, alternates: Alternate[] = []) {
  return [
    "  <url>",
    `    <loc>${escapeXml(url)}</loc>`,
    ...(updatedAt ? [`    <lastmod>${new Date(updatedAt).toISOString()}</lastmod>`] : []),
    ...alternates.map(
      ({ hrefLang, href }) =>
        `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escapeXml(href)}"/>`,
    ),
    "  </url>",
  ].join("\n");
}

export function buildClubSitemap({
  site,
  events,
  announcements,
}: {
  site: Pick<ClubSite, "hostname" | "communitySlug" | "content" | "defaultLanguage">;
  events: ClubSitemapEntry[];
  announcements: ClubSitemapEntry[];
}) {
  const alternates = listClubHomeAlternates(site);
  const homeLanguages = site.content.languages ?? [site.defaultLanguage];
  const toUrl = (longPath: string) =>
    `${toClubOrigin(site.hostname)}${toClubPath(longPath, site.communitySlug)}`;

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...homeLanguages.map((language) =>
      buildUrlElement(toClubHomeUrl(site, language), null, alternates),
    ),
    buildUrlElement(`${toClubOrigin(site.hostname)}${CLUB_EVENTS_PATH}`, null),
    ...events.map(({ slugOrId, updatedAt }) =>
      buildUrlElement(toUrl(Routes.community.event(site.communitySlug, slugOrId)), updatedAt),
    ),
    ...announcements.map(({ slugOrId, updatedAt }) =>
      buildUrlElement(toUrl(Routes.community.announcement(site.communitySlug, slugOrId)), updatedAt),
    ),
    "</urlset>",
    "",
  ].join("\n");
}

/** One group for everybody: a group for a single bot would make that bot skip these rules. */
export function buildClubRobots(hostname: string) {
  return [
    "# Search engines and AI assistants are welcome.",
    "User-agent: *",
    "Allow: /",
    "Allow: /api/og/",
    "Disallow: /api/",
    "Disallow: /auth/",
    "",
    `Sitemap: ${toClubOrigin(hostname)}/sitemap.xml`,
    "",
  ].join("\n");
}

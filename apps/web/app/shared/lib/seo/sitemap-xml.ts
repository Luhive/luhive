export type SitemapAlternate = { hrefLang: string; href: string };

export function escapeXml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Some columns have no time zone. The database writes those in UTC. */
function toLastModified(updatedAt: string) {
  const hasTimeZone = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/.test(updatedAt);
  return new Date(hasTimeZone ? updatedAt : `${updatedAt}Z`).toISOString();
}

/** One page of a sitemap. `updatedAt` is null when it is not known. */
export function buildUrlElement(
  url: string,
  updatedAt: string | null,
  alternates: SitemapAlternate[] = [],
) {
  return [
    "  <url>",
    `    <loc>${escapeXml(url)}</loc>`,
    ...(updatedAt ? [`    <lastmod>${toLastModified(updatedAt)}</lastmod>`] : []),
    ...alternates.map(
      ({ hrefLang, href }) =>
        `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escapeXml(href)}"/>`,
    ),
    "  </url>",
  ].join("\n");
}

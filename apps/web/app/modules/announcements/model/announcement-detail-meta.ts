import type { AnnouncementDetailLoaderData } from "~/modules/announcements/server/announcement-detail-loader.server";
import { Routes } from "~/shared/lib/routing/routes";

const SITE_URL = "https://luhive.com";
const LOGO_URL = `${SITE_URL}/brand/luhive-logo.png`;

function summarize(text: string, max = 160) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/**
 * Announcement pages are articles to crawlers. Emitting NewsArticle JSON-LD and
 * article:* meta gives them machine-readable publish/modify dates and a schema.
 */
export function meta({ data }: { data?: AnnouncementDetailLoaderData }) {
  const announcement = data?.announcement;
  const community = data?.community;

  if (!announcement || !community) {
    return [
      { title: "Announcement not found - Luhive" },
      { name: "robots", content: "noindex" },
    ];
  }

  const url = `${SITE_URL}${Routes.community.announcement(community.slug, announcement.id)}`;
  const communityUrl = `${SITE_URL}${Routes.community.detail(community.slug)}`;
  const title = `${announcement.title} - ${community.name}`;
  const description = summarize(announcement.description) || `Announcement from ${community.name} on Luhive`;
  const published = new Date(announcement.created_at).toISOString();
  const modified = new Date(announcement.updated_at || announcement.created_at).toISOString();
  const images = announcement.images.map((img) => img.image_url);
  const image = images[0];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}#article`,
    headline: announcement.title.slice(0, 110),
    description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: published,
    dateModified: modified,
    inLanguage: "en",
    ...(images.length > 0 ? { image: images } : {}),
    author: { "@type": "Organization", name: community.name, url: communityUrl },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Luhive",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: LOGO_URL },
    },
  };

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },

    { property: "og:type", content: "article" },
    { property: "og:site_name", content: "Luhive" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(image ? [{ property: "og:image", content: image }] : []),
    { property: "article:published_time", content: published },
    { property: "article:modified_time", content: modified },
    { property: "article:author", content: community.name },

    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    ...(image ? [{ name: "twitter:image", content: image }] : []),

    { "script:ld+json": structuredData },
  ];
}

import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import { toBlogFeedUrl, toBlogUrl } from "~/modules/blog/model/blog-seo";
import { toBlogArticle } from "~/modules/blog/model/blog-views";
import type { BlogLanguage, BlogPost } from "~/modules/blog/model/blog.types";
import { escapeXml } from "~/shared/lib/seo/sitemap-xml";

/** The RSS feed of one language, the newest event first. */
export function buildBlogFeed(posts: BlogPost[], language: BlogLanguage): string {
  const { listTitle, listDescription } = BLOG_LABELS[language];
  const items = posts.flatMap((post) => {
    const article = toBlogArticle(post, language);
    if (!article?.publishedOn) return [];
    const url = escapeXml(toBlogUrl(language, article.slug));
    return [
      "    <item>",
      `      <title>${escapeXml(article.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <description>${escapeXml(article.summary)}</description>`,
      `      <dc:creator>${escapeXml(article.author)}</dc:creator>`,
      `      <pubDate>${new Date(article.publishedOn).toUTCString()}</pubDate>`,
      "    </item>",
    ].join("\n");
  });

  return `${[
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "  <channel>",
    `    <title>${escapeXml(`${listTitle} - Luhive`)}</title>`,
    `    <link>${toBlogUrl(language)}</link>`,
    `    <description>${escapeXml(listDescription)}</description>`,
    `    <language>${language}</language>`,
    `    <atom:link href="${toBlogFeedUrl(language)}" rel="self" type="application/rss+xml"/>`,
    ...items,
    "  </channel>",
    "</rss>",
  ].join("\n")}\n`;
}

import { blogPostSchema } from "~/modules/blog/model/blog-schema";
import type { BlogPost } from "~/modules/blog/model/blog.types";

const cover = { file: "cover.jpg", width: 1600, height: 1067, alt: { en: "People", az: "İnsanlar" } };
export const enText = {
  title: "A talk",
  shortSummary: "One line.",
  summary: "Two sentences. Here.",
  place: "Baku",
};
export const azText = { ...enText, title: "Söhbət", place: "Bakı" };

export const recapContent = {
  category: "recap" as const,
  status: "published" as const,
  eventDate: "2026-12-25",
  publishedOn: "2026-12-28",
  author: "Writer",
  community: { slug: "club", name: "Club" },
  cover,
  text: { en: enText, az: azText },
};

/** Only what a guide cannot go without. */
export const guideContent = {
  category: "guide" as const,
  status: "published" as const,
  publishedOn: "2026-12-26",
  author: "Writer",
  text: { en: { title: "How to", shortSummary: "One line.", body: "First." } },
};

export function buildRecap(slug: string, changes: object = {}): BlogPost {
  return { slug, ...blogPostSchema.parse({ ...recapContent, ...changes }) };
}

export function buildGuide(slug: string, changes: object = {}): BlogPost {
  return { slug, ...blogPostSchema.parse({ ...guideContent, ...changes }) };
}

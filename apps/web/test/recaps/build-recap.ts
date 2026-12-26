import { recapSchema } from "~/modules/recaps/model/recap-schema";
import type { Recap } from "~/modules/recaps/model/recap.types";

const cover = { file: "cover.jpg", width: 1600, height: 1067, alt: { en: "People", az: "İnsanlar" } };
export const enText = {
  title: "A talk",
  shortSummary: "One line.",
  summary: "Two sentences. Here.",
  place: "Baku",
};
export const azText = { ...enText, title: "Söhbət", place: "Bakı" };

export const validContent = {
  status: "published" as const,
  eventDate: "2026-12-25",
  publishedOn: "2026-12-28",
  author: "Writer",
  community: { slug: "club", name: "Club" },
  cover,
  text: { en: enText, az: azText },
};

export function buildRecap(slug: string, changes: object = {}): Recap {
  return { slug, ...recapSchema.parse({ ...validContent, ...changes }) };
}

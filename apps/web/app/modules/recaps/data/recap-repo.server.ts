import { RECAP_SLUG_PATTERN, recapSchema } from "~/modules/recaps/model/recap-schema";
import { sortRecaps } from "~/modules/recaps/model/recap-views";
import type { Recap } from "~/modules/recaps/model/recap.types";

const contentFiles = import.meta.glob<{ default: unknown }>("../content/*.ts", { eager: true });

function readRecap(filePath: string, content: unknown): Recap[] {
  const slug = filePath.replace(/^.*\/|\.ts$/g, "");
  const { success, data, error } = recapSchema.safeParse(content);
  if (success && RECAP_SLUG_PATTERN.test(slug)) return [{ slug, ...data }];

  const problems = error?.issues.map(({ path, message }) => `${path.join(".")}: ${message}`) ?? [
    "the file name may have only small Latin letters, digits and hyphens",
  ];
  const message = `Recap ${slug} is not valid. ${problems.join("; ")}`;
  if (import.meta.env.DEV) throw new Error(message);
  // The tests stop this before a release. If it still happens, only this recap is missing.
  console.error(message);
  return [];
}

const allRecaps = sortRecaps(
  Object.entries(contentFiles).flatMap(([filePath, file]) => readRecap(filePath, file.default)),
);
const publishedRecaps = allRecaps.filter(({ status }) => status === "published");

/** Newest first. Drafts are in it in local development only, never in a production build. */
export function listVisibleRecaps(): Recap[] {
  return import.meta.env.DEV ? allRecaps : publishedRecaps;
}

/** Newest first, without drafts everywhere. For search engines. */
export function listPublishedRecaps(): Recap[] {
  return publishedRecaps;
}

export function findVisibleRecap(slug: string): Recap | null {
  return listVisibleRecaps().find((recap) => recap.slug === slug) ?? null;
}

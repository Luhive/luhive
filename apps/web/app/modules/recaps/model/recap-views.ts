import { RECAP_LANGUAGES } from "~/modules/recaps/model/recap-schema";
import type {
  Recap,
  RecapArticle,
  RecapLanguage,
  RecapListItem,
  RecapPhoto,
} from "~/modules/recaps/model/recap.types";

// Not `/recaps/`: the server answers a request for a public folder itself, before the page.
const PHOTOS_BASE = "/recap-photos";

function toPhoto(slug: string, photo: Recap["cover"], language: RecapLanguage): RecapPhoto {
  return {
    src: `${PHOTOS_BASE}/${slug}/${photo.file}`,
    width: photo.width,
    height: photo.height,
    alt: photo.alt[language] ?? "",
    caption: photo.caption?.[language] ?? null,
  };
}

export function listRecapLanguages(recap: Pick<Recap, "text">): RecapLanguage[] {
  return RECAP_LANGUAGES.filter((language) => recap.text[language]);
}

/** Null when there is no text in this language. */
export function toRecapListItem(recap: Recap, language: RecapLanguage): RecapListItem | null {
  const text = recap.text[language];
  if (!text) return null;
  return {
    slug: recap.slug,
    language,
    isDraft: recap.status === "draft",
    title: text.title,
    shortSummary: text.shortSummary,
    eventDate: recap.eventDate,
    communityName: recap.community.name,
    cover: toPhoto(recap.slug, recap.cover, language),
  };
}

/** Null when there is no text in this language. */
export function toRecapArticle(recap: Recap, language: RecapLanguage): RecapArticle | null {
  const text = recap.text[language];
  const item = toRecapListItem(recap, language);
  if (!text || !item) return null;
  return {
    ...item,
    languages: listRecapLanguages(recap),
    publishedOn: recap.publishedOn ?? null,
    lastModifiedOn: recap.updatedOn ?? recap.publishedOn ?? null,
    author: recap.author,
    communitySlug: recap.community.slug,
    eventSlug: recap.eventSlug ?? null,
    summary: text.summary,
    place: text.place,
    speakers: text.speakers,
    takeaways: text.takeaways,
    body: text.body ?? null,
    fromTheRoom: text.fromTheRoom ?? null,
    photos: recap.photos.map((photo) => toPhoto(recap.slug, photo, language)),
  };
}

/** The newest event first. */
export function sortRecaps(recaps: Recap[]) {
  return [...recaps].sort(
    (a, b) =>
      b.eventDate.localeCompare(a.eventDate) ||
      (b.publishedOn ?? "").localeCompare(a.publishedOn ?? "") ||
      a.slug.localeCompare(b.slug),
  );
}

export function listRecapItems(recaps: Recap[], language: RecapLanguage): RecapListItem[] {
  return recaps.flatMap((recap) => toRecapListItem(recap, language) ?? []);
}

/** One link per recap for pages in English: the English text, or else the one there is. */
export function listRecapLinks(recaps: Recap[]): RecapListItem[] {
  return recaps.flatMap((recap) => toRecapListItem(recap, listRecapLanguages(recap)[0]) ?? []);
}

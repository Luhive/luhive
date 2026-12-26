import type { z } from "zod";
import type { RECAP_LANGUAGES, recapSchema } from "~/modules/recaps/model/recap-schema";

export type RecapLanguage = (typeof RECAP_LANGUAGES)[number];

/** A recap file with all its languages. */
export type Recap = z.output<typeof recapSchema> & { slug: string };

export type RecapPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
};

/** A recap in a list, in one language. */
export type RecapListItem = {
  slug: string;
  language: RecapLanguage;
  isDraft: boolean;
  title: string;
  shortSummary: string;
  eventDate: string;
  communityName: string;
  cover: RecapPhoto;
  /** The photos after the cover. */
  photos: RecapPhoto[];
};

/** A whole recap in one language. */
export type RecapArticle = RecapListItem & {
  /** Every language this recap can be read in, its own included. */
  languages: RecapLanguage[];
  publishedOn: string | null;
  lastModifiedOn: string | null;
  author: string;
  communitySlug: string;
  eventSlug: string | null;
  summary: string;
  place: string;
  speakers: { name: string; role?: string }[];
  takeaways: string[];
  body: string | null;
  fromTheRoom: string | null;
};

export type RecapListLoaderData = {
  language: RecapLanguage;
  /** Every language that has a list to show, the current one included. */
  languages: RecapLanguage[];
  recaps: RecapListItem[];
};

export type RecapNextEvent = { slug: string; title: string };

export type RecapDetailLoaderData = {
  recap: RecapArticle;
  /** Streams in. Null when the community has nothing planned. */
  nextEvent: Promise<RecapNextEvent | null>;
};

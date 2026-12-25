import type { DeckDrawing, DeckTone } from "~/modules/club-site/model/club-content";

/** A photo from the club, ready to show. */
export type DeckPhoto = {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  /** Horizontal `object-position`, 0 to 100. */
  focusX: number;
};

export type DeckPhotoCard = {
  kind: "photo";
  photo: DeckPhoto;
  label: string | null;
  tone: DeckTone;
  isLabelPinned: boolean;
};

export type DeckWordCard = { kind: "words"; words: string; tone: DeckTone };

export type DeckCard = DeckPhotoCard | DeckWordCard;

/** A card in the first fan. Points at the story it belongs to when that story is on the page. */
export type DeckHeroCard = DeckPhotoCard & { storySlug: string | null };

/** A finished event with what the club added to it. */
export type DeckStory = {
  slug: string;
  title: string;
  /** "3–4 mart 2027" */
  dateLabel: string;
  text: string | null;
  coverUrl: string | null;
  label: string | null;
  tone: DeckTone;
  cards: DeckCard[];
  results: { name: string; note: string | null }[];
};

export type DeckClosing = {
  title: string;
  text: string | null;
  label: string;
  drawings: { drawing: DeckDrawing; label: string }[];
};

/** Counted for the whole club. Null when a number could not be read. */
export type ClubCounts = {
  eventCount: number | null;
  /** Visits to the pages of the club's own events. */
  eventViewCount: number | null;
  certificateCount: number | null;
  /** Visits to certificate pages, without their owners and without bots. */
  certificateViewCount: number | null;
};

/** Null is a number the page leaves out. */
export type DeckStats = ClubCounts & {
  memberCount: number | null;
  /** The last finished events, oldest first. */
  eventDays: { day: number; month: string }[];
};

export type DeckHome = {
  hero: DeckHeroCard[];
  featuredStory: DeckStory | null;
  /** Newest first, without the featured one. */
  stories: DeckStory[];
  /** Null unless the club asks for it. */
  stats: DeckStats | null;
  gallery: DeckPhoto[];
  closing: DeckClosing;
};

import { formatClubEventDateRange } from "~/modules/club-site/model/club-events";
import type { ClubLanguage, DeckContent, DeckTone } from "~/modules/club-site/model/club-content";
import type { ClubPastEvent, ClubPhoto } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { buildDeckStats } from "~/modules/club-site/model/deck-stats";
import type {
  ClubCounts,
  DeckCard,
  DeckClosing,
  DeckHeroCard,
  DeckHome,
  DeckPhoto,
  DeckPhotoCard,
  DeckStory,
} from "~/modules/club-site/model/deck.types";

const HERO_CARD_COUNT = 7;
/** Next to the featured one. They are shown in pairs. */
const OTHER_STORY_COUNT = 4;
const DEFAULT_TONE: DeckTone = "primary";
const CENTER_FOCUS = 50;

type StoryContent = NonNullable<DeckContent["stories"]>[number];
type CardContent = NonNullable<StoryContent["cards"]>[number];
type PhotoCardContent = Extract<CardContent, { photoId: string }>;
type PhotoById = Map<string, ClubPhoto>;

function toDeckPhoto(photo: ClubPhoto, focusX = CENTER_FOCUS): DeckPhoto {
  const { id, url, alt, width, height } = photo;
  return { id, url, alt, width, height, focusX };
}

/** Null when the photo was deleted, so its card is left out. */
function toPhotoCard(card: PhotoCardContent, photoById: PhotoById): DeckPhotoCard | null {
  const photo = photoById.get(card.photoId);
  if (!photo) return null;
  return {
    kind: "photo",
    photo: toDeckPhoto(photo, card.focusX),
    label: card.label ?? null,
    tone: card.tone ?? DEFAULT_TONE,
    isLabelPinned: card.isLabelPinned ?? false,
  };
}

function toDeckCard(card: CardContent, photoById: PhotoById): DeckCard | null {
  if ("photoId" in card) return toPhotoCard(card, photoById);
  return { kind: "words", words: card.words, tone: card.tone ?? DEFAULT_TONE };
}

/** Works without `story`: the event then shows with its own title, date and cover. */
function toDeckStory(
  event: ClubPastEvent,
  story: StoryContent | undefined,
  photoById: PhotoById,
  language: ClubLanguage,
): DeckStory {
  return {
    slug: event.slug,
    title: story?.title ?? event.title,
    dateLabel: formatClubEventDateRange(event, language),
    text: story?.text ?? null,
    coverUrl: event.coverUrl,
    label: story?.label ?? null,
    tone: story?.tone ?? DEFAULT_TONE,
    cards: (story?.cards ?? [])
      .map((card) => toDeckCard(card, photoById))
      .filter((card) => card !== null),
    results: (story?.results ?? []).map(({ name, note }) => ({ name, note: note ?? null })),
  };
}

/** The club's own order decides when several stories are featured. */
function findFeaturedEvent(stories: StoryContent[], events: ClubPastEvent[]) {
  const eventBySlug = new Map(events.map((event) => [event.slug, event]));
  return stories
    .filter((story) => story.isFeatured)
    .map((story) => eventBySlug.get(story.eventSlug))
    .find((event) => event !== undefined);
}

function buildHero(
  hero: DeckContent["hero"],
  photos: ClubPhoto[],
  photoById: PhotoById,
  shownSlugs: Set<string>,
): DeckHeroCard[] {
  const cards: NonNullable<DeckContent["hero"]> =
    hero ?? photos.slice(0, HERO_CARD_COUNT).map((photo) => ({ photoId: photo.id }));
  return cards.flatMap((card) => {
    const photoCard = toPhotoCard(card, photoById);
    if (!photoCard) return [];
    const { eventSlug } = card;
    return [{ ...photoCard, storySlug: eventSlug && shownSlugs.has(eventSlug) ? eventSlug : null }];
  });
}

function buildGallery(
  gallery: DeckContent["gallery"],
  photos: ClubPhoto[],
  photoById: PhotoById,
): DeckPhoto[] {
  if (!gallery) return photos.map((photo) => toDeckPhoto(photo));
  return gallery.flatMap(({ photoId, focusX }) => {
    const photo = photoById.get(photoId);
    return photo ? [toDeckPhoto(photo, focusX)] : [];
  });
}

function buildClosing(closing: DeckContent["closing"], language: ClubLanguage): DeckClosing {
  const labels = CLUB_LABELS[language];
  return {
    title: closing?.title ?? labels.closingTitle,
    text: closing?.text ?? null,
    label: closing?.label ?? labels.you,
    drawings: closing?.drawings ?? [],
  };
}

/** Everything only the `deck` template shows. `pastEvents` are sorted newest first. */
export function buildDeckHome({
  deckContent,
  photos,
  pastEvents,
  counts,
  memberCount,
  language,
}: {
  deckContent: DeckContent | undefined;
  photos: ClubPhoto[];
  pastEvents: ClubPastEvent[];
  /** Null when the club does not show its numbers. */
  counts: ClubCounts | null;
  memberCount: number | null;
  language: ClubLanguage;
}): DeckHome {
  const photoById: PhotoById = new Map(photos.map((photo) => [photo.id, photo]));
  const storyContents = deckContent?.stories ?? [];
  const storyBySlug = new Map(storyContents.map((story) => [story.eventSlug, story]));
  const toStory = (event: ClubPastEvent) =>
    toDeckStory(event, storyBySlug.get(event.slug), photoById, language);

  const featuredEvent = findFeaturedEvent(storyContents, pastEvents);
  const featuredStory = featuredEvent ? toStory(featuredEvent) : null;
  const stories = pastEvents
    .filter((event) => event !== featuredEvent)
    .slice(0, OTHER_STORY_COUNT)
    .map(toStory);
  const shownStories = featuredStory ? [featuredStory, ...stories] : stories;
  const shownSlugs = new Set(shownStories.map((story) => story.slug));

  return {
    hero: buildHero(deckContent?.hero, photos, photoById, shownSlugs),
    featuredStory,
    stories,
    stats: counts && buildDeckStats({ counts, memberCount, pastEvents, language }),
    gallery: buildGallery(deckContent?.gallery, photos, photoById),
    closing: buildClosing(deckContent?.closing, language),
  };
}

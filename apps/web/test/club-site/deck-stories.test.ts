import { describe, expect, it } from "vitest";
import type { DeckContent } from "~/modules/club-site/model/club-content";
import type { ClubPastEvent, ClubPhoto } from "~/modules/club-site/model/club-home.types";
import { buildDeckHome } from "~/modules/club-site/model/deck-stories";

function createPhoto(id: string): ClubPhoto {
  return {
    id,
    url: `https://example.com/${id}.jpg`,
    alt: `Photo ${id}`,
    caption: "Caption",
    dateLabel: null,
    width: 1600,
    height: 1200,
  };
}

function createEvent(slug: string): ClubPastEvent {
  return {
    id: `id-${slug}`,
    slug,
    title: `Title ${slug}`,
    coverUrl: `https://example.com/${slug}.jpg`,
    startTime: "2026-03-03T06:00:00Z",
    endTime: "2026-03-04T15:00:00Z",
    timezone: "Asia/Baku",
  };
}

const photos = ["1", "2", "3", "4", "5", "6", "7", "8"].map(createPhoto);
const events = ["a", "b", "c", "d", "e", "f"].map(createEvent);

function build(
  deckContent?: DeckContent,
  { shownPhotos = photos, pastEvents = events, language = "en" as "en" | "az" } = {},
) {
  return buildDeckHome({
    deckContent,
    photos: shownPhotos,
    pastEvents,
    counts: null,
    memberCount: null,
    language,
  });
}

function slugsOf(stories: { slug: string }[]) {
  return stories.map((story) => story.slug);
}

describe("stories", () => {
  it("shows an event without a story with its own title, date and cover", () => {
    const { featuredStory, stories } = build(undefined, { pastEvents: [createEvent("a")] });
    expect(featuredStory).toBeNull();
    expect(stories).toEqual([
      {
        slug: "a",
        title: "Title a",
        dateLabel: "3–4 March 2026",
        text: null,
        coverUrl: "https://example.com/a.jpg",
        label: null,
        tone: "primary",
        cards: [],
        results: [],
      },
    ]);
  });

  it("adds the club's texts, photos and results to the event with the same slug", () => {
    const { stories } = build(
      {
        stories: [
          {
            eventSlug: "a",
            title: "Short",
            text: "Two days",
            label: "Winners",
            tone: "green",
            cards: [
              { photoId: "2", focusX: 0, label: "Stage", tone: "red", isLabelPinned: true },
              { photoId: "deleted" },
              { words: "Open day" },
            ],
            results: [{ name: "First", note: "300 AZN" }, { name: "Second" }],
          },
        ],
      },
      { pastEvents: [createEvent("a")], language: "az" },
    );
    expect(stories[0]).toMatchObject({
      title: "Short",
      dateLabel: "3–4 mart 2026",
      text: "Two days",
      label: "Winners",
      tone: "green",
      results: [
        { name: "First", note: "300 AZN" },
        { name: "Second", note: null },
      ],
    });
    expect(stories[0]?.cards).toEqual([
      {
        kind: "photo",
        photo: {
          id: "2",
          url: "https://example.com/2.jpg",
          alt: "Photo 2",
          width: 1600,
          height: 1200,
          focusX: 0,
        },
        label: "Stage",
        tone: "red",
        isLabelPinned: true,
      },
      { kind: "words", words: "Open day", tone: "primary" },
    ]);
  });

  it("shows four other events next to the featured one, which may be older", () => {
    const deck = build({ stories: [{ eventSlug: "f", isFeatured: true }] });
    expect(deck.featuredStory?.slug).toBe("f");
    expect(slugsOf(deck.stories)).toEqual(["a", "b", "c", "d"]);
  });

  it("features the club's first choice whose event is there", () => {
    const deck = build({
      stories: [
        { eventSlug: "not-finished", isFeatured: true },
        { eventSlug: "c", isFeatured: true },
        { eventSlug: "a", isFeatured: true },
      ],
    });
    expect(deck.featuredStory?.slug).toBe("c");
    expect(slugsOf(deck.stories)).toEqual(["a", "b", "d", "e"]);
  });

  it("invents nothing without events", () => {
    const deck = build({ stories: [{ eventSlug: "a", isFeatured: true }] }, { pastEvents: [] });
    expect(deck).toMatchObject({ featuredStory: null, stories: [] });
  });
});

describe("hero", () => {
  it("uses the first seven photos, without labels, when the club chose none", () => {
    const { hero } = build();
    expect(hero.map((card) => card.photo.id)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
    expect(hero[0]).toMatchObject({
      kind: "photo",
      label: null,
      tone: "primary",
      isLabelPinned: false,
      storySlug: null,
      photo: { focusX: 50 },
    });
  });

  it("leaves out a card whose photo was deleted", () => {
    const { hero } = build({ hero: [{ photoId: "deleted" }, { photoId: "8", label: "Opening" }] });
    expect(hero).toHaveLength(1);
    expect(hero[0]).toMatchObject({ photo: { id: "8" }, label: "Opening" });
  });

  it("links a card to its story only when that story is on the page", () => {
    const { hero } = build({
      hero: [
        { photoId: "1", eventSlug: "a" },
        { photoId: "2", eventSlug: "f" },
        // Only four events fit next to the featured one.
        { photoId: "3", eventSlug: "e" },
        { photoId: "4", eventSlug: "unknown" },
        { photoId: "5" },
      ],
      stories: [{ eventSlug: "f", isFeatured: true }],
    });
    expect(hero.map((card) => card.storySlug)).toEqual(["a", "f", null, null, null]);
  });

  it("is empty without photos", () => {
    const deck = build(undefined, { shownPhotos: [] });
    expect(deck).toMatchObject({ hero: [], gallery: [] });
  });
});

describe("gallery", () => {
  it("shows all photos when the club chose none", () => {
    const { gallery } = build();
    expect(gallery).toHaveLength(8);
    expect(gallery[0]).toEqual({
      id: "1",
      url: "https://example.com/1.jpg",
      alt: "Photo 1",
      width: 1600,
      height: 1200,
      focusX: 50,
    });
  });

  it("follows the club's order and leaves out deleted photos", () => {
    const { gallery } = build({
      gallery: [{ photoId: "3", focusX: 20 }, { photoId: "deleted" }, { photoId: "1" }],
    });
    expect(gallery.map(({ id, focusX }) => [id, focusX])).toEqual([
      ["3", 20],
      ["1", 50],
    ]);
  });
});

describe("closing", () => {
  it("has a title and a label in the club's language when the club wrote none", () => {
    expect(build().closing).toEqual({
      title: "The next card is yours.",
      text: null,
      label: "@you",
      drawings: [],
    });
    expect(build(undefined, { language: "az" }).closing).toMatchObject({
      title: "Növbəti kart sənindir.",
      label: "@sən",
    });
  });

  it("shows the club's own texts and drawings", () => {
    const closing = {
      title: "Yours",
      text: "Bring an idea",
      label: "@me",
      drawings: [{ drawing: "idea" as const, label: "Idea" }],
    };
    expect(build({ closing }).closing).toEqual(closing);
  });
});

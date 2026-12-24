/** Section ids of the `deck` page. The shared header links to `inside`. */
export const DECK_ANCHORS = { nextEvent: "events", pastEvents: "past", gallery: "inside" } as const;

/** Each past event has its own, so cards in the first fan can point at it. */
export const getStoryAnchor = (eventSlug: string) => `past-${eventSlug}`;

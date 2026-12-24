import { describe, expect, it } from "vitest";
import { type DeckView, getNextDeckView } from "~/modules/club-site/model/deck-view";

const BELOW = { isInView: false, isSeen: false, isBelow: true };
const ABOVE = { isInView: false, isSeen: false, isBelow: false };
const PEEKING = { isInView: true, isSeen: false, isBelow: false };
const SEEN = { isInView: true, isSeen: true, isBelow: false };

const follow = (changes: (typeof SEEN)[]) =>
  changes.reduce<DeckView[]>((views, change) => [...views, getNextDeckView(views.at(-1), change)], []);

describe("getNextDeckView", () => {
  it("waits below the screen, enters once, and returns on later visits", () => {
    expect(follow([BELOW, PEEKING, SEEN, ABOVE, PEEKING, SEEN, BELOW, SEEN])).toEqual([
      "ahead",
      "ahead",
      "first",
      "away",
      "away",
      "again",
      "away",
      "again",
    ]);
  });

  it("leaves what is already on screen as it is", () => {
    expect(follow([PEEKING, SEEN, PEEKING])).toEqual([undefined, undefined, undefined]);
  });

  it("does not deal cards that a jump skipped over", () => {
    expect(follow([ABOVE, SEEN])).toEqual(["away", "again"]);
  });

  it("still deals cards that were scrolled past too fast to be seen", () => {
    expect(follow([BELOW, ABOVE, SEEN])).toEqual(["ahead", "ahead", "first"]);
  });
});

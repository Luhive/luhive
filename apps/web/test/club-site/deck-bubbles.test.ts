import { describe, expect, it } from "vitest";
import { buildDeckBubbles, type DeckLabel } from "~/modules/club-site/model/deck-bubbles";
import {
  getCoverFanLayout,
  getHeroFanLayout,
  getStoryFanLayout,
} from "~/modules/club-site/model/deck-fan-layout";

const pinned = (text: string): DeckLabel => ({ text, tone: "primary", isPinned: true });
const quiet = (text: string): DeckLabel => ({ text, tone: "ink", isPinned: false });

const listPhoneTexts = (bubbles: ReturnType<typeof buildDeckBubbles>) =>
  bubbles.flatMap((bubble) => (bubble && !bubble.isHiddenOnPhones ? [bubble.text] : []));

describe("buildDeckBubbles", () => {
  it("keeps the outer labels on phones, as the prototype does", () => {
    const labels = [
      pinned("Check-in"),
      quiet("Opening"),
      pinned("Our helpers"),
      quiet("A guest speaker"),
      pinned("Certificates"),
      quiet("On stage"),
      pinned("Winners: First Team"),
    ];
    const bubbles = buildDeckBubbles(labels, getHeroFanLayout(7));

    expect(listPhoneTexts(bubbles)).toEqual(["Check-in", "Winners: First Team"]);
    expect(bubbles.map((bubble) => bubble?.isPinned && bubble.order)).toEqual([
      0,
      false,
      1,
      false,
      2,
      false,
      3,
    ]);
    // The two that are left on phones follow each other without a gap.
    expect([bubbles[0]?.phoneOrder, bubbles[6]?.phoneOrder]).toEqual([0, 1]);
  });

  it("adds the middle label when it fits between the outer ones", () => {
    const labels = [pinned("One"), null, pinned("Two"), null, pinned("Three")];
    expect(listPhoneTexts(buildDeckBubbles(labels, getHeroFanLayout(5)))).toEqual([
      "One",
      "Two",
      "Three",
    ]);
  });

  it("shows one label when two long ones would overlap", () => {
    const long = "A label with almost forty characters";
    const labels = [pinned(long), null, null, pinned(long)];
    expect(listPhoneTexts(buildDeckBubbles(labels, getStoryFanLayout(4)))).toEqual([long]);
  });

  it("keeps the cover's label before the ones beside it", () => {
    const labels = [pinned("A side label"), pinned("The cover's own label"), pinned("Another one")];
    expect(listPhoneTexts(buildDeckBubbles(labels, getCoverFanLayout(3), 1))).toEqual([
      "The cover's own label",
    ]);
  });
});

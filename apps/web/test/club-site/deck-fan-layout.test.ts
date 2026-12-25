import { describe, expect, it } from "vitest";
import {
  type DeckFanLayout,
  getClosingFanLayout,
  getCoverFanLayout,
  getHeroFanLayout,
  getStoryFanLayout,
} from "~/modules/club-site/model/deck-fan-layout";

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

function listValues(layout: DeckFanLayout, key: "x" | "y" | "width" | "rotation" | "layer") {
  return layout.cards.map((card) => card[key]);
}

/** Prototype values have one decimal in places, which is less than a pixel on the page. */
function expectClose(actual: number[], expected: number[]) {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, index) => expect(Math.abs(value - expected[index])).toBeLessThan(0.06));
}

function expectInsideFan(layout: DeckFanLayout) {
  for (const { x, y, width, phone } of layout.cards) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(100.02);
    expect(y + width / 0.94).toBeLessThanOrEqual(layout.height);
    if (!phone) continue;
    expect(phone.x).toBeGreaterThanOrEqual(0);
    expect(phone.x + phone.width).toBeLessThanOrEqual(100.02);
    expect(phone.y + phone.width / 0.94).toBeLessThanOrEqual(layout.phoneHeight);
  }
}

function expectCentered(layout: DeckFanLayout) {
  const [first] = layout.cards;
  const last = layout.cards[layout.cards.length - 1];
  expect(first.x).toBeCloseTo(100 - last.x - last.width, 1);
}

describe("getHeroFanLayout", () => {
  const prototype = getHeroFanLayout(7);

  it("matches the prototype with 7 cards", () => {
    expectClose(listValues(prototype, "x"), [0, 13.1, 26.2, 39.25, 52.3, 65.4, 78.5]);
    expectClose(listValues(prototype, "y"), [10.6, 7.6, 6.1, 5.6, 6.1, 7.6, 10.6]);
    expect(listValues(prototype, "rotation")).toEqual([-10, -6.5, -3, 0.5, 3.5, 6.5, 10]);
    expect(listValues(prototype, "layer")).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(listValues(prototype, "width"))).toEqual(new Set([21.5]));
    expect(prototype.height).toBeCloseTo(34, 1);
  });

  it("matches the prototype's five cards on phones", () => {
    const phones = prototype.cards.map((card) => card.phone);
    expect(phones.map((phone) => phone === null)).toEqual([
      false,
      true,
      false,
      false,
      false,
      true,
      false,
    ]);
    const shown = phones.filter((phone) => phone !== null);
    expectClose(shown.map((phone) => phone.x), [0, 16.5, 33, 49.5, 66]);
    expectClose(shown.map((phone) => phone.y), [13, 10.5, 9.8, 10.5, 13]);
    expect(new Set(shown.map((phone) => phone.width))).toEqual(new Set([34]));
    expect(prototype.phoneHeight).toBeCloseTo(52, 1);
  });

  it.each(numbers(7))("keeps %i cards centred and inside the fan", (count) => {
    const layout = getHeroFanLayout(count);
    expect(layout.cards).toHaveLength(count);
    expectInsideFan(layout);
    expectCentered(layout);
    expect(layout.cards.filter((card) => card.phone)).toHaveLength(Math.min(count, 5));
  });

  it("always keeps the outer cards on phones", () => {
    for (const count of numbers(7)) {
      const { cards } = getHeroFanLayout(count);
      expect(cards[0].phone).not.toBeNull();
      expect(cards[count - 1].phone).not.toBeNull();
    }
  });
});

describe("getStoryFanLayout", () => {
  it("matches the prototype with 4 cards", () => {
    const layout = getStoryFanLayout(4);
    expectClose(listValues(layout, "x"), [0, 21.33, 42.67, 64]);
    expectClose(listValues(layout, "y"), [12.38, 9.38, 9.38, 12.38]);
    expectClose(listValues(layout, "rotation"), [-6.9, -2.3, 2.3, 6.9]);
    expect(listValues(layout, "layer")).toEqual([1, 2, 3, 4]);
    expect(layout.height).toBeCloseTo(54, 1);
  });

  it.each(numbers(6))("keeps %i cards centred and inside the fan", (count) => {
    const layout = getStoryFanLayout(count);
    expectInsideFan(layout);
    expectCentered(layout);
  });
});

describe("getCoverFanLayout", () => {
  it("matches the prototype with a card on each side", () => {
    const layout = getCoverFanLayout(3);
    expect(listValues(layout, "x")).toEqual([0, 28, 56]);
    expect(listValues(layout, "y")).toEqual([16, 12, 16]);
    expect(listValues(layout, "rotation")).toEqual([-8, 0, 8]);
    expect(listValues(layout, "layer")).toEqual([1, 3, 2]);
    expect(layout.height).toBe(64);
  });

  it("keeps the cover on top of a single card", () => {
    const layout = getCoverFanLayout(2);
    const [card, cover] = layout.cards;
    expect(cover.layer).toBeGreaterThan(card.layer);
    expectInsideFan(layout);
    expectCentered(layout);
  });
});

describe("getClosingFanLayout", () => {
  it("matches the prototype with 4 drawings", () => {
    const layout = getClosingFanLayout(4);
    expect(listValues(layout, "x")).toEqual([0, 18.25, 36.5, 54.75, 73]);
    expect(listValues(layout, "y")).toEqual([17, 12.5, 7, 12.5, 17]);
    expect(listValues(layout, "rotation")).toEqual([-10, -5, 0, 5, 10]);
    expect(listValues(layout, "layer")).toEqual([1, 2, 9, 4, 3]);
    expect(layout).toMatchObject({ height: 46, emptyIndex: 2 });
  });

  it.each([0, 1, 2, 3, 4])("puts the empty card on top of %i drawings", (count) => {
    const layout = getClosingFanLayout(count);
    const emptyCard = layout.cards[layout.emptyIndex];
    expect(layout.cards).toHaveLength(count + 1);
    expect(emptyCard).toMatchObject({ y: 7, rotation: 0 });
    expect(Math.max(...listValues(layout, "layer"))).toBe(emptyCard.layer);
    expect(new Set(listValues(layout, "layer")).size).toBe(count + 1);
    expectInsideFan(layout);
    expectCentered(layout);
  });
});

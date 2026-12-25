import { describe, expect, it } from "vitest";
import {
  getReleaseStep,
  getWheelReach,
  getWheelTurn,
  listWheelSlots,
  WHEEL_MIN_PHOTO_COUNT,
  WHEEL_SLOT_COUNT,
} from "~/modules/club-site/model/deck-wheel";

const photoCounts = Array.from({ length: 24 - WHEEL_MIN_PHOTO_COUNT + 1 }, (_, i) => i + 3);
const DESKTOP = { radius: 1420, photoWidth: 286, photoHeight: 337 };
const PHONE = { radius: 1090, photoWidth: 220, photoHeight: 260 };

describe("listWheelSlots", () => {
  it.each(photoCounts)("never shows one of %i photos twice in a row", (photoCount) => {
    for (const step of [0, 1, 7, 40, -13]) {
      const inOrder = listWheelSlots(step, photoCount).sort((a, b) => a.degrees - b.degrees);
      expect(inOrder).toHaveLength(WHEEL_SLOT_COUNT);
      inOrder
        .slice(1)
        .forEach((slot, index) => expect(slot.photoIndex).not.toBe(inOrder[index].photoIndex));
    }
  });

  it("shows the next photo at the top after one step", () => {
    const findTop = (step: number) => listWheelSlots(step, 10).find((slot) => slot.distance === 0);
    expect([0, 1, 10, -1].map((step) => findTop(step)?.photoIndex)).toEqual([0, 1, 0, 9]);
    expect(findTop(31)?.degrees).toBe(-getWheelTurn(31));
  });

  it("changes photos only far from the top", () => {
    const before = listWheelSlots(4, 7);
    const after = listWheelSlots(5, 7);
    const changed = after.filter((slot, index) => slot.photoIndex !== before[index].photoIndex);
    expect(changed.every((slot) => slot.distance > 10)).toBe(true);
  });
});

describe("getWheelReach", () => {
  it.each([
    [320, PHONE, 1],
    [375, PHONE, 1],
    [768, PHONE, 2],
    [1440, DESKTOP, 4],
    [1920, DESKTOP, 5],
  ])("knows which photos are in view at %i pixels", (viewWidth, size, reach) => {
    expect(getWheelReach({ viewWidth, ...size })).toBe(reach);
  });
});

describe("getReleaseStep", () => {
  const release = (turn: number, pxPerMs: number, startStep = 0) =>
    getReleaseStep({ startStep, turn, pxPerMs, size: PHONE });

  it("goes back after a short slow drag", () => expect(release(-4, 0)).toBe(0));
  it("goes to the nearest photo after a long slow drag", () => {
    expect(release(-7, 0)).toBe(1);
    expect(release(25, 0)).toBe(-2);
  });
  it("moves on after a flick", () => {
    expect(release(-1, -0.3)).toBe(1);
    expect(release(-37, 0.3, 3)).toBe(2);
  });
  it("coasts further after a fast flick", () => expect(release(-10, -2.5)).toBe(2));
});

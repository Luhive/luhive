import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  hideCardOnDevice,
  isCardHiddenOnDevice,
  isCardMinimizedOnDevice,
  minimizeCardOnDevice,
} from "~/modules/newsletter/model/newsletter-card-storage";

const DAY_MS = 24 * 60 * 60 * 1000;

beforeEach(() => {
  const items = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("stays away for a year after it was hidden", () => {
  expect(isCardHiddenOnDevice()).toBe(false);
  hideCardOnDevice();
  vi.advanceTimersByTime(364 * DAY_MS);
  expect(isCardHiddenOnDevice()).toBe(true);
  vi.advanceTimersByTime(2 * DAY_MS);
  expect(isCardHiddenOnDevice()).toBe(false);
});

it("starts small after it was minimized, and is not hidden", () => {
  expect(isCardMinimizedOnDevice()).toBe(false);
  minimizeCardOnDevice();
  expect(isCardMinimizedOnDevice()).toBe(true);
  expect(isCardHiddenOnDevice()).toBe(false);
});

it("does not fail when the browser blocks storage", () => {
  vi.stubGlobal("localStorage", undefined);
  expect(() => hideCardOnDevice()).not.toThrow();
  expect(() => minimizeCardOnDevice()).not.toThrow();
  expect(isCardMinimizedOnDevice()).toBe(false);
  expect(isCardHiddenOnDevice()).toBe(false);
});

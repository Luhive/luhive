import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  isCardMinimizedOnDevice,
  minimizeCardOnDevice,
} from "~/modules/newsletter/model/newsletter-card-storage";

beforeEach(() => {
  const items = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("starts small after it was minimized", () => {
  expect(isCardMinimizedOnDevice()).toBe(false);
  minimizeCardOnDevice();
  expect(isCardMinimizedOnDevice()).toBe(true);
});

it("does not fail when the browser blocks storage", () => {
  vi.stubGlobal("localStorage", undefined);
  expect(() => minimizeCardOnDevice()).not.toThrow();
  expect(isCardMinimizedOnDevice()).toBe(false);
});

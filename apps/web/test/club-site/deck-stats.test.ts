import { describe, expect, it } from "vitest";
import type { ClubPastEvent } from "~/modules/club-site/model/club-home.types";
import type { ClubCounts } from "~/modules/club-site/model/deck.types";
import { buildDeckStats, formatCount } from "~/modules/club-site/model/deck-stats";

const counts: ClubCounts = {
  eventCount: 4,
  eventViewCount: 900,
  certificateCount: 50,
  certificateViewCount: 20,
};

const createEvent = (startTime: string): ClubPastEvent => ({
  id: startTime,
  slug: startTime,
  title: "Talk",
  coverUrl: null,
  startTime,
  endTime: null,
  timezone: "Asia/Baku",
});

const pastEvents = [
  // Already the next day in Baku.
  createEvent("2026-04-14T21:00:00Z"),
  createEvent("2026-04-02T10:00:00Z"),
  createEvent("2026-03-03T10:00:00Z"),
  createEvent("2026-02-01T10:00:00Z"),
];

function build(changes: Partial<ClubCounts> = {}, memberCount: number | null = 100) {
  return buildDeckStats({
    counts: { ...counts, ...changes },
    memberCount,
    pastEvents,
    language: "az",
  });
}

describe("buildDeckStats", () => {
  it("shows the last three events as days, oldest first", () => {
    expect(build()).toEqual({
      ...counts,
      memberCount: 100,
      eventDays: [
        { day: 3, month: "mart" },
        { day: 2, month: "aprel" },
        { day: 15, month: "aprel" },
      ],
    });
  });

  it("names the months in Russian", () => {
    const stats = buildDeckStats({ counts, memberCount: 100, pastEvents, language: "ru" });
    expect(stats?.eventDays).toEqual([
      { day: 3, month: "марта" },
      { day: 2, month: "апреля" },
      { day: 15, month: "апреля" },
    ]);
  });

  it("leaves out zeros like numbers that are not known", () => {
    const stats = build({ certificateCount: 0, certificateViewCount: 0, eventViewCount: null });
    expect(stats).toMatchObject({
      certificateCount: null,
      certificateViewCount: null,
      eventViewCount: null,
      eventCount: 4,
    });
  });

  it("needs two numbers for a section", () => {
    const nothing = { eventCount: 0, eventViewCount: 0, certificateViewCount: 0 };
    expect(build(nothing)).toBeNull();
    expect(build({ ...nothing, eventCount: 1 })).not.toBeNull();
    expect(build(nothing, null)).toBeNull();
  });
});

describe("formatCount", () => {
  it.each([
    [7, "7", "7"],
    [160, "160", "160"],
    [1234, "1,234", "1\u00a0234"],
    [1234567, "1,234,567", "1\u00a0234\u00a0567"],
  ])("writes %i", (count, english, azerbaijani) => {
    expect(formatCount(count, "en")).toBe(english);
    expect(formatCount(count, "az")).toBe(azerbaijani);
    expect(formatCount(count, "ru")).toBe(azerbaijani);
  });
});

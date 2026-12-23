import { describe, expect, it } from "vitest";
import {
  buildNextMeetupLabel,
  formatClubEventDate,
  formatClubPhotoDate,
  getClubEventPriceLabel,
  getEventPlaceLabel,
  mergeClubEvents,
} from "~/modules/club-site/model/club-events";
import type { ClubEvent } from "~/modules/club-site/model/club-home.types";

const now = new Date("2026-12-19T10:00:00Z");

function createEvent(id: string, startTime: string): ClubEvent {
  return {
    id,
    slug: id,
    title: id,
    coverUrl: null,
    startTime,
    endTime: null,
    timezone: "Asia/Baku",
    isOnline: false,
    locationName: "Baku",
    capacity: null,
    priceMinor: null,
    currency: "AZN",
  };
}

const running = createEvent("running", "2026-12-19T09:00:00Z");
const today = createEvent("today", "2026-12-19T14:00:00Z");
const later = createEvent("later", "2026-12-26T14:00:00Z");

describe("mergeClubEvents", () => {
  it("sorts by start, drops repeats and keeps the limit", () => {
    const merged = mergeClubEvents([later, running, today, later], 2);
    expect(merged.map((event) => event.id)).toEqual(["running", "today"]);
  });

  it("compares moments, not text, when offsets differ", () => {
    const early = createEvent("early", "2026-12-19T15:00:00+04:00");
    expect(mergeClubEvents([today, early], 4).map((event) => event.id)).toEqual(["early", "today"]);
  });
});

describe("buildNextMeetupLabel", () => {
  it("names the first event that has not started, in the event's time zone", () => {
    expect(buildNextMeetupLabel([running, today, later], now)).toBe(
      "Next meetup · Sat, 19 Dec, 18:00",
    );
  });

  it("says a meetup is on when only running events are left", () => {
    expect(buildNextMeetupLabel([running], now)).toBe("Meetup happening now");
  });

  it("is empty without events", () => {
    expect(buildNextMeetupLabel([], now)).toBeNull();
  });
});

describe("event labels", () => {
  it("uses the day in the event's time zone", () => {
    expect(formatClubEventDate("2026-12-31T21:00:00Z", "Asia/Baku")).toBe("Fri, 1 Jan");
    expect(formatClubEventDate("2026-12-31T21:00:00Z", "UTC")).toBe("Thu, 31 Dec");
  });

  it("shows Online instead of a place", () => {
    expect(getEventPlaceLabel({ isOnline: true, locationName: "Baku" })).toBe("Online");
    expect(getEventPlaceLabel({ isOnline: false, locationName: null })).toBeNull();
  });
});

describe("getClubEventPriceLabel", () => {
  it("shows the price of a paid event only", () => {
    expect(getClubEventPriceLabel({ priceMinor: 2000, currency: "AZN" })).toBe("20 AZN");
    expect(getClubEventPriceLabel({ priceMinor: 1250, currency: "AZN" })).toBe("12.50 AZN");
    expect(getClubEventPriceLabel({ priceMinor: null, currency: "AZN" })).toBeNull();
  });
});

describe("formatClubPhotoDate", () => {
  it("keeps the day of a plain date", () => {
    expect(formatClubPhotoDate("2024-12-07")).toBe("Sat, 7 Dec");
  });

  it("has no label when the date is not known", () => {
    expect(formatClubPhotoDate(null)).toBeNull();
  });
});

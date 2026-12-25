import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildNextMeetupLabel,
  formatClubEventDate,
  formatClubEventDateRange,
  formatClubPhotoDate,
  getClubEventPriceLabel,
  getEventPlaceLabel,
  mergeClubEvents,
  mergePastEvents,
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

describe("mergePastEvents", () => {
  it("sorts newest first, drops repeats and keeps the limit", () => {
    const merged = mergePastEvents([running, later, today, later], 2);
    expect(merged.map((event) => event.id)).toEqual(["later", "today"]);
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

  it("follows the language of the club", () => {
    expect(buildNextMeetupLabel([today], now, "az")).toBe("Növbəti tədbir · 19 dekabr, şənbə, 18:00");
    expect(buildNextMeetupLabel([running], now, "az")).toBe("İndi keçirilir");
  });

  it("speaks Russian", () => {
    expect(buildNextMeetupLabel([today], now, "ru")).toBe(
      "Ближайшее событие · 19 декабря, суббота, 18:00",
    );
    expect(buildNextMeetupLabel([running], now, "ru")).toBe("Идёт сейчас");
  });
});

describe("event labels", () => {
  it("uses the day in the event's time zone", () => {
    expect(formatClubEventDate("2026-12-31T21:00:00Z", "Asia/Baku")).toBe("Fri, 1 Jan");
    expect(formatClubEventDate("2026-12-31T21:00:00Z", "UTC")).toBe("Thu, 31 Dec");
  });

  it("writes the day in Azerbaijani, also in the event's time zone", () => {
    expect(formatClubEventDate("2026-12-25T07:30:00Z", "Asia/Baku", "az")).toBe("25 dekabr, cümə");
    expect(formatClubEventDate("2026-12-31T21:00:00Z", "Asia/Baku", "az")).toBe("1 yanvar, cümə");
    expect(formatClubEventDate("2026-12-31T21:00:00Z", "UTC", "az")).toBe("31 dekabr, cümə axşamı");
  });

  it("knows every Azerbaijani weekday", () => {
    // 21 December 2026 is a Monday.
    const week = [21, 22, 23, 24, 25, 26, 27].map((day) =>
      formatClubEventDate(`2026-12-${day}T12:00:00Z`, "UTC", "az"),
    );
    expect(week).toEqual([
      "21 dekabr, bazar ertəsi",
      "22 dekabr, çərşənbə axşamı",
      "23 dekabr, çərşənbə",
      "24 dekabr, cümə axşamı",
      "25 dekabr, cümə",
      "26 dekabr, şənbə",
      "27 dekabr, bazar",
    ]);
  });

  it("knows every Russian weekday", () => {
    const week = [21, 22, 23, 24, 25, 26, 27].map((day) =>
      formatClubEventDate(`2026-12-${day}T12:00:00Z`, "UTC", "ru"),
    );
    expect(week).toEqual([
      "21 декабря, понедельник",
      "22 декабря, вторник",
      "23 декабря, среда",
      "24 декабря, четверг",
      "25 декабря, пятница",
      "26 декабря, суббота",
      "27 декабря, воскресенье",
    ]);
  });

  it("shows Online instead of a place", () => {
    expect(getEventPlaceLabel({ isOnline: true, locationName: "Baku" })).toBe("Online");
    expect(getEventPlaceLabel({ isOnline: false, locationName: null })).toBeNull();
    expect(getEventPlaceLabel({ isOnline: true, locationName: null }, "az")).toBe("Onlayn");
    expect(getEventPlaceLabel({ isOnline: true, locationName: null }, "ru")).toBe("Онлайн");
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

  it("follows the language of the club", () => {
    expect(formatClubPhotoDate("2024-12-07", "az")).toBe("7 dekabr, şənbə");
  });

  it("writes a plain date in Russian", () => {
    expect(formatClubPhotoDate("2024-12-07", "ru")).toBe("7 декабря, суббота");
  });

  it("has no label when the date is not known", () => {
    expect(formatClubPhotoDate(null)).toBeNull();
  });
});

describe("formatClubEventDateRange", () => {
  function range(startTime: string, endTime: string | null, language: "en" | "az" | "ru") {
    return formatClubEventDateRange({ startTime, endTime, timezone: "Asia/Baku" }, language);
  }

  it.each([
    ["one day", "2027-04-14T14:00:00Z", "2027-04-14T16:00:00Z", "14 aprel 2027", "14 April 2027"],
    ["no end", "2027-04-14T14:00:00Z", null, "14 aprel 2027", "14 April 2027"],
    ["two days", "2027-03-03T06:00:00Z", "2027-03-04T15:00:00Z", "3–4 mart 2027", "3–4 March 2027"],
    ["two months", "2026-11-30T06:00:00Z", "2026-12-01T15:00:00Z", "30 noyabr – 1 dekabr 2026", "30 November – 1 December 2026"],
    ["two years", "2026-12-30T06:00:00Z", "2027-01-02T15:00:00Z", "30 dekabr 2026 – 2 yanvar 2027", "30 December 2026 – 2 January 2027"],
    // Baku is four hours ahead of UTC.
    ["the event's time zone", "2026-12-31T21:00:00Z", "2026-12-31T23:00:00Z", "1 yanvar 2027", "1 January 2027"],
    ["an end at midnight", "2027-04-14T14:00:00Z", "2027-04-14T20:00:00Z", "14 aprel 2027", "14 April 2027"],
    ["an end before the start", "2027-04-14T14:00:00Z", "2027-04-01T14:00:00Z", "14 aprel 2027", "14 April 2027"],
  ])("shows %s", (_case, startTime, endTime, azerbaijani, english) => {
    expect(range(startTime, endTime, "az")).toBe(azerbaijani);
    expect(range(startTime, endTime, "en")).toBe(english);
  });

  it.each([
    ["2027-04-14T14:00:00Z", "2027-04-14T16:00:00Z", "14 апреля 2027"],
    ["2027-03-03T06:00:00Z", "2027-03-04T15:00:00Z", "3–4 марта 2027"],
    ["2026-11-30T06:00:00Z", "2026-12-01T15:00:00Z", "30 ноября – 1 декабря 2026"],
    ["2026-12-30T06:00:00Z", "2027-01-02T15:00:00Z", "30 декабря 2026 – 2 января 2027"],
  ])("writes %s to %s in Russian", (startTime, endTime, russian) => {
    expect(range(startTime, endTime, "ru")).toBe(russian);
  });
});

describe("locales of the server", () => {
  afterEach(() => vi.restoreAllMocks());

  // Every Node build has English. Another locale may be missing and silently turn into English.
  it("asks Intl for English only", () => {
    const DateTimeFormat = Intl.DateTimeFormat;
    const dateTimeFormat = vi
      .spyOn(Intl, "DateTimeFormat")
      .mockImplementation(function (...args) {
        return new DateTimeFormat(...args);
      });
    buildNextMeetupLabel([today], now, "az");
    formatClubEventDateRange(today, "az");
    formatClubPhotoDate("2024-12-07", "az");
    buildNextMeetupLabel([today], now, "ru");
    formatClubEventDateRange(today, "ru");

    const locales = dateTimeFormat.mock.calls.map(([locale]) => locale);
    expect(locales.length).toBeGreaterThan(0);
    expect(locales.filter((locale) => locale !== "en-GB")).toEqual([]);
  });
});

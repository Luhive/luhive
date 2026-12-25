import { minorToMajorUnits } from "@luhive/domain/v1/money";
import {
  type CalendarDay,
  MONTH_NAMES,
  toCalendarDay,
  WEEKDAY_NAMES,
} from "~/modules/club-site/model/club-calendar";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import type { ClubEvent, ClubPastEvent } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { formatEventTimeRange } from "~/modules/hub/utils/format-event-schedule";

/** Own and co-hosted events as one list, soonest first, each event once. */
export function mergeClubEvents(events: ClubEvent[], limit: number): ClubEvent[] {
  const eventById = new Map(events.map((event) => [event.id, event]));
  return [...eventById.values()]
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime))
    .slice(0, limit);
}

/** Own and co-hosted finished events as one list, newest first, each event once. */
export function mergePastEvents(events: ClubPastEvent[], limit: number): ClubPastEvent[] {
  const eventById = new Map(events.map((event) => [event.id, event]));
  return [...eventById.values()]
    .sort((a, b) => Date.parse(b.startTime) - Date.parse(a.startTime))
    .slice(0, limit);
}

/** The `club` template's own English words. Other languages use the shared labels. */
const NEXT_MEETUP_WORDS: Record<ClubLanguage, { next: string; now: string }> = {
  en: { next: "Next meetup", now: "Meetup happening now" },
  az: { next: CLUB_LABELS.az.nextEvent, now: CLUB_LABELS.az.happeningNow },
  ru: { next: CLUB_LABELS.ru.nextEvent, now: CLUB_LABELS.ru.happeningNow },
};

/** "Sat, 19 Dec", "19 dekabr, şənbə" or "19 декабря, суббота", in the event's own time zone. */
export function formatClubEventDate(
  startTime: string,
  timeZone: string,
  language: ClubLanguage = "en",
): string {
  if (language !== "en") {
    const { day, monthIndex, weekdayIndex } = toCalendarDay(Date.parse(startTime), timeZone);
    return `${day} ${MONTH_NAMES[language][monthIndex]}, ${WEEKDAY_NAMES[language][weekdayIndex]}`;
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(startTime));
  const find = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${find("weekday")}, ${find("day")} ${find("month")}`;
}

/** "3–4 mart 2027": the days a finished event took, in its own time zone. */
export function formatClubEventDateRange(
  event: Pick<ClubPastEvent, "startTime" | "endTime" | "timezone">,
  language: ClubLanguage = "en",
): string {
  const startMs = Date.parse(event.startTime);
  // An event that ends at midnight does not reach into the next day.
  const lastMs = event.endTime ? Math.max(startMs, Date.parse(event.endTime) - 1) : startMs;
  const first = toCalendarDay(startMs, event.timezone);
  const last = toCalendarDay(lastMs, event.timezone);

  const label = ({ day, monthIndex }: CalendarDay) =>
    `${day} ${MONTH_NAMES[language][monthIndex]}`;
  const end = `${label(last)} ${last.year}`;
  if (first.year !== last.year) return `${label(first)} ${first.year} – ${end}`;
  if (first.monthIndex !== last.monthIndex) return `${label(first)} – ${end}`;
  return first.day === last.day ? end : `${first.day}–${end}`;
}

/** `takenOn` is a plain date, so it is read in UTC to keep the same day everywhere. */
export function formatClubPhotoDate(
  takenOn: string | null,
  language: ClubLanguage = "en",
): string | null {
  return takenOn ? formatClubEventDate(takenOn, "UTC", language) : null;
}

/** The first event that has not started. `events` are sorted by start. */
export function findNextEvent(events: ClubEvent[], now: Date): ClubEvent | null {
  return events.find((event) => Date.parse(event.startTime) > now.getTime()) ?? null;
}

/** Names the next event. While only running events are left, says so instead. */
export function buildNextMeetupLabel(
  events: ClubEvent[],
  now: Date,
  language: ClubLanguage = "en",
): string | null {
  const words = NEXT_MEETUP_WORDS[language];
  const nextEvent = findNextEvent(events, now);
  if (nextEvent) {
    const { startTime, timezone } = nextEvent;
    return `${words.next} · ${formatClubEventDate(startTime, timezone, language)}, ${formatEventTimeRange(startTime, null, timezone)}`;
  }
  return events.length > 0 ? words.now : null;
}

/** "20 AZN", or "12.50 AZN" when it is not a whole amount. Null when the event is free. */
export function getClubEventPriceLabel(event: Pick<ClubEvent, "priceMinor" | "currency">) {
  if (!event.priceMinor) return null;
  const amount = minorToMajorUnits(event.priceMinor);
  return `${Number.isInteger(amount) ? amount : amount.toFixed(2)} ${event.currency}`;
}

export function getEventPlaceLabel(
  event: Pick<ClubEvent, "isOnline" | "locationName">,
  language: ClubLanguage = "en",
) {
  return event.isOnline ? CLUB_LABELS[language].online : event.locationName;
}

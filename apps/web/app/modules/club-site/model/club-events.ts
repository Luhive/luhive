import type { ClubEvent } from "~/modules/club-site/model/club-home.types";
import { formatEventTimeRange } from "~/modules/hub/utils/format-event-schedule";

/** Own and co-hosted events as one list, soonest first, each event once. */
export function mergeClubEvents(events: ClubEvent[], limit: number): ClubEvent[] {
  const eventById = new Map(events.map((event) => [event.id, event]));
  return [...eventById.values()]
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime))
    .slice(0, limit);
}

/** "Sat, 19 Dec", in the event's own time zone. */
export function formatClubEventDate(startTime: string, timeZone: string): string {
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

/** `takenOn` is a plain date, so it is read in UTC to keep the same day everywhere. */
export function formatClubPhotoDate(takenOn: string | null): string | null {
  return takenOn ? formatClubEventDate(takenOn, "UTC") : null;
}

/** Counts Monday to Sunday weeks of the calendar as it reads in the time zone. */
function findWeekNumber(date: Date, timeZone: string) {
  // en-CA writes dates as YYYY-MM-DD.
  const calendarDate = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const daysSinceEpoch = Date.parse(calendarDate) / 86_400_000;
  // 1 January 1970 was a Thursday, three days after its week's Monday.
  return Math.floor((daysSinceEpoch + 3) / 7);
}

/** Not started yet, and starts in the same week as `now`, both in the event's time zone. */
export function isThisWeek(startTime: string, timeZone: string, now: Date): boolean {
  const start = new Date(startTime);
  return start > now && findWeekNumber(start, timeZone) === findWeekNumber(now, timeZone);
}

/** The first event that has not started. `events` are sorted by start. */
export function findNextEvent(events: ClubEvent[], now: Date): ClubEvent | null {
  return events.find((event) => Date.parse(event.startTime) > now.getTime()) ?? null;
}

/** Names the next event. While only running events are left, says so instead. */
export function buildNextMeetupLabel(events: ClubEvent[], now: Date): string | null {
  const nextEvent = findNextEvent(events, now);
  if (nextEvent) {
    const { startTime, timezone } = nextEvent;
    return `Next meetup · ${formatClubEventDate(startTime, timezone)}, ${formatEventTimeRange(startTime, null, timezone)}`;
  }
  return events.length > 0 ? "Meetup happening now" : null;
}

export function getEventPlaceLabel(event: Pick<ClubEvent, "isOnline" | "locationName">) {
  return event.isOnline ? "Online" : event.locationName;
}

import { MONTH_NAMES, toCalendarDay } from "~/modules/club-site/model/club-calendar";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import type { ClubPastEvent } from "~/modules/club-site/model/club-home.types";
import type { ClubCounts, DeckStats } from "~/modules/club-site/model/deck.types";

const SHOWN_DAY_COUNT = 3;
const MIN_STAT_COUNT = 2;

/** A zero says nothing good about a club, so it is left out like a number that is not known. */
const orNull = (count: number | null) => count || null;

/** The club's numbers, or null when there are too few of them for a section. */
export function buildDeckStats({
  counts,
  memberCount,
  pastEvents,
  language,
}: {
  counts: ClubCounts;
  memberCount: number | null;
  /** Newest first. */
  pastEvents: ClubPastEvent[];
  language: ClubLanguage;
}): DeckStats | null {
  const stats = {
    memberCount: orNull(memberCount),
    eventCount: orNull(counts.eventCount),
    eventViewCount: orNull(counts.eventViewCount),
    certificateViewCount: orNull(counts.certificateViewCount),
  };
  if (Object.values(stats).filter((count) => count !== null).length < MIN_STAT_COUNT) return null;

  const eventDays = pastEvents
    .slice(0, SHOWN_DAY_COUNT)
    .reverse()
    .map(({ startTime, timezone }) => {
      const { day, monthIndex } = toCalendarDay(Date.parse(startTime), timezone);
      return { day, month: MONTH_NAMES[language][monthIndex] };
    });
  return { ...stats, certificateCount: orNull(counts.certificateCount), eventDays };
}

/** "1,234" in English, "1 234" in Azerbaijani and Russian. Written here for the same reason as the month names. */
export function formatCount(count: number, language: ClubLanguage): string {
  return String(count).replace(/\B(?=(\d{3})+$)/g, language === "en" ? "," : "\u00a0");
}

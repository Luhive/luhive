import type { ClubLanguage } from "~/modules/club-site/model/club-content";

/**
 * Names are written here instead of taken from `Intl`, so dates look the same whatever
 * locales the server was built with.
 */
export const MONTH_NAMES: Record<ClubLanguage, readonly string[]> = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  az: [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avqust",
    "sentyabr",
    "oktyabr",
    "noyabr",
    "dekabr",
  ],
  // The form used after a day number: "17 ноября".
  ru: [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
  ],
};

/** Sunday first, as `Date` counts them. English dates get theirs from `Intl`. */
export const WEEKDAY_NAMES: Record<Exclude<ClubLanguage, "en">, readonly string[]> = {
  az: [
    "bazar",
    "bazar ertəsi",
    "çərşənbə axşamı",
    "çərşənbə",
    "cümə axşamı",
    "cümə",
    "şənbə",
  ],
  ru: [
    "воскресенье",
    "понедельник",
    "вторник",
    "среда",
    "четверг",
    "пятница",
    "суббота",
  ],
};

export type CalendarDay = {
  year: number;
  /** 0 to 11, as `Date` counts them. */
  monthIndex: number;
  day: number;
  /** 0 is Sunday. */
  weekdayIndex: number;
};

/** The day a moment falls on in a time zone. Only numbers are read from `Intl`. */
export function toCalendarDay(momentMs: number, timeZone: string): CalendarDay {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(momentMs);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  const year = read("year");
  const monthIndex = read("month") - 1;
  const day = read("day");
  return {
    year,
    monthIndex,
    day,
    weekdayIndex: new Date(Date.UTC(year, monthIndex, day)).getUTCDay(),
  };
}

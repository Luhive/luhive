import type { RecapLanguage } from "~/modules/recaps/model/recap.types";

/** Each in its own words, so everybody finds theirs. */
export const RECAP_LANGUAGE_NAMES: Record<RecapLanguage, string> = {
  en: "English",
  az: "Azərbaycanca",
};

type RecapLabels = {
  listTitle: string;
  listDescription: string;
  emptyTitle: string;
  emptyText: string;
  seeEvents: string;
  allRecaps: string;
  language: string;
  draft: string;
  date: string;
  place: string;
  speakers: (count: number) => string;
  community: string;
  author: string;
  event: string;
  eventPage: string;
  takeaways: string;
  fromTheRoom: string;
  photos: string;
  nextTimeTitle: string;
  joinText: (communityName: string) => string;
  join: string;
  nextEventText: (eventTitle: string) => string;
  nextEvent: string;
};

export const RECAP_LABELS: Record<RecapLanguage, RecapLabels> = {
  en: {
    listTitle: "Event recaps",
    listDescription:
      "What people shared, built and talked about at community events in Azerbaijan.",
    emptyTitle: "No recaps yet",
    emptyText: "Until the first one is here, see which events are coming up.",
    seeEvents: "See events",
    allRecaps: "All recaps",
    language: "Language",
    draft: "Draft",
    date: "Date",
    place: "Place",
    speakers: (count) => (count === 1 ? "Speaker" : "Speakers"),
    community: "Community",
    author: "Written by",
    event: "Event",
    eventPage: "Event page",
    takeaways: "What to take away",
    fromTheRoom: "From the room",
    photos: "Photos",
    nextTimeTitle: "Be in the room next time",
    joinText: (communityName) => `Join ${communityName} and hear about its next event.`,
    join: "Join the community",
    nextEventText: (eventTitle) => `Coming up: ${eventTitle}`,
    nextEvent: "See the next event",
  },
  az: {
    listTitle: "Tədbirlərdən qeydlər",
    listDescription:
      "Azərbaycandakı icma tədbirlərində insanlar nə paylaşdı, nə qurdu və nədən danışdı.",
    emptyTitle: "Hələ qeyd yoxdur",
    emptyText: "İlk qeyd dərc olunana qədər qarşıdan gələn tədbirlərə bax.",
    seeEvents: "Tədbirlərə bax",
    allRecaps: "Bütün qeydlər",
    language: "Dil",
    draft: "Qaralama",
    date: "Tarix",
    place: "Məkan",
    speakers: (count) => (count === 1 ? "Spiker" : "Spikerlər"),
    community: "İcma",
    author: "Müəllif",
    event: "Tədbir",
    eventPage: "Tədbirin səhifəsi",
    takeaways: "Əsas fikirlər",
    fromTheRoom: "Zaldan bir detal",
    photos: "Fotolar",
    nextTimeTitle: "Növbəti dəfə sən də gəl",
    joinText: (communityName) =>
      `${communityName} icmasına qoşul, növbəti tədbirdən xəbərin olsun.`,
    join: "İcmaya qoşul",
    nextEventText: (eventTitle) => `Növbəti tədbir: ${eventTitle}`,
    nextEvent: "Növbəti tədbirə bax",
  },
};

const MONTHS: Record<RecapLanguage, string[]> = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  az: [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr",
  ],
};

/** Takes `2026-12-25`. Not every browser knows Azerbaijani month names, so they are here. */
export function formatRecapDate(isoDate: string, language: RecapLanguage) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const monthName = MONTHS[language][month - 1];
  return language === "az" ? `${day} ${monthName} ${year}` : `${monthName} ${day}, ${year}`;
}

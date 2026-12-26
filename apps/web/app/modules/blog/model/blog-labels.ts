import type { BlogCategory, BlogLanguage } from "~/modules/blog/model/blog.types";

/** Each in its own words, so everybody finds theirs. */
export const BLOG_LANGUAGE_NAMES: Record<BlogLanguage, string> = {
  en: "English",
  az: "Azərbaycanca",
};

type BlogLabels = {
  blog: string;
  categories: Record<BlogCategory, string>;
  category: string;
  allCategories: string;
  emptyTitle: string;
  emptyText: string;
  seeEvents: string;
  language: string;
  draft: string;
  speakers: (count: number) => string;
  author: string;
  eventDate: string;
  published: string;
  eventPage: string;
  takeaways: string;
  fromTheRoom: string;
  photos: string;
  previousPhoto: string;
  nextPhoto: string;
  nextTimeTitle: string;
  joinText: (communityName: string) => string;
  join: string;
  nextEventText: (eventTitle: string) => string;
  nextEvent: string;
};

export const BLOG_LABELS: Record<BlogLanguage, BlogLabels> = {
  en: {
    blog: "Blog",
    categories: { recap: "Recaps", story: "Stories", guide: "Guides" },
    category: "Category",
    allCategories: "All",
    emptyTitle: "No posts yet",
    emptyText: "Until the first one is here, see which events are coming up.",
    seeEvents: "See events",
    language: "Language",
    draft: "Draft",
    speakers: (count) => (count === 1 ? "Speaker" : "Speakers"),
    author: "Written by",
    eventDate: "Event date",
    published: "Published",
    eventPage: "Event page",
    takeaways: "What to take away",
    fromTheRoom: "From the room",
    photos: "Photos",
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    nextTimeTitle: "Be in the room next time",
    joinText: (communityName) => `Join ${communityName} and hear about its next event.`,
    join: "Join the community",
    nextEventText: (eventTitle) => `Coming up: ${eventTitle}`,
    nextEvent: "See the next event",
  },
  az: {
    blog: "Bloq",
    categories: { recap: "Tədbirdən qalanlar", story: "Hekayələr", guide: "Bələdçilər" },
    category: "Kateqoriya",
    allCategories: "Hamısı",
    emptyTitle: "Hələ yazı yoxdur",
    emptyText: "İlk yazı dərc olunana qədər qarşıdan gələn tədbirlərə bax.",
    seeEvents: "Tədbirlərə bax",
    language: "Dil",
    draft: "Qaralama",
    speakers: (count) => (count === 1 ? "Spiker" : "Spikerlər"),
    author: "Müəllif",
    eventDate: "Tədbirin tarixi",
    published: "Dərc olunub",
    eventPage: "Tədbirin səhifəsi",
    takeaways: "Əsas fikirlər",
    fromTheRoom: "Zaldan bir detal",
    photos: "Fotolar",
    previousPhoto: "Əvvəlki foto",
    nextPhoto: "Növbəti foto",
    nextTimeTitle: "Növbəti dəfə sən də gəl",
    joinText: (communityName) =>
      `${communityName} icmasına qoşul, növbəti tədbirdən xəbərin olsun.`,
    join: "İcmaya qoşul",
    nextEventText: (eventTitle) => `Növbəti tədbir: ${eventTitle}`,
    nextEvent: "Növbəti tədbirə bax",
  },
};

const MONTHS: Record<BlogLanguage, string[]> = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  az: [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr",
  ],
};

/** Not every browser knows Azerbaijani month names, so they are here. */
function readBlogDate(isoDate: string, language: BlogLanguage) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { year, monthName: MONTHS[language][month - 1], day };
}

/** `2026-12-25` as "December 25, 2026" or "25 dekabr 2026". */
export function formatBlogDate(isoDate: string, language: BlogLanguage) {
  const { year, monthName, day } = readBlogDate(isoDate, language);
  return language === "az" ? `${day} ${monthName} ${year}` : `${monthName} ${day}, ${year}`;
}

/** The two parts of the large date in the margin: "25" and "December 2026". */
export function splitBlogDate(isoDate: string, language: BlogLanguage) {
  const { year, monthName, day } = readBlogDate(isoDate, language);
  return { day: String(day), monthAndYear: `${monthName} ${year}` };
}

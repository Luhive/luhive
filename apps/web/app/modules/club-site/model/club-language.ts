import type { ClubContent, ClubLanguage } from "~/modules/club-site/model/club-content";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";

/** `?lang=ru` chooses a language on pages with one address for all languages, such as an event. */
const LANGUAGE_PARAM = "lang";
const LANGUAGE_COOKIE = "club_language";
const ONE_YEAR_S = 365 * 24 * 60 * 60;

/** Each in its own words, so everybody finds theirs. */
export const LANGUAGE_NAMES: Record<ClubLanguage, string> = {
  az: "Azərbaycanca",
  en: "English",
  ru: "Русский",
};

function findOffered(content: ClubContent, value: string | null | undefined) {
  return content.languages?.find((language) => language === value) ?? null;
}

/** The home page's address in a language: `/ru`, or `/` for the default one. */
export function toClubHomePath(language: ClubLanguage, defaultLanguage: ClubLanguage) {
  return language === defaultLanguage ? "/" : `/${language}`;
}

/** The language of a home page address such as `/ru`, or null for any other page. */
export function findHomePathLanguage(pathname: string, content: ClubContent) {
  return findOffered(content, pathname.replace(/\/$/, "").slice(1));
}

/** Keeps the choice for the pages that have one address for all languages. */
export function buildLanguageCookie(language: ClubLanguage, protocol: string) {
  const secure = protocol === "https:" ? "; Secure" : "";
  return `${LANGUAGE_COOKIE}=${language}; Path=/; Max-Age=${ONE_YEAR_S}; SameSite=Lax${secure}`;
}

/** Where a language link leads: the same page without the parameter, and the cookie to set. */
export function findLanguageChoice(requestUrl: string, content: ClubContent) {
  const { pathname, searchParams, protocol } = new URL(requestUrl);
  const language = findOffered(content, searchParams.get(LANGUAGE_PARAM));
  if (!language) return null;

  searchParams.delete(LANGUAGE_PARAM);
  const search = searchParams.toString();
  return {
    // One slash, so `//other.example` can never become another site.
    location: `${pathname.replace(/^\/+/, "/")}${search && `?${search}`}`,
    cookie: buildLanguageCookie(language, protocol),
  };
}

/** The language the visitor chose earlier, or null. */
export function findRememberedLanguage(content: ClubContent, cookieHeader: string | null) {
  const pair = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LANGUAGE_COOKIE}=`));
  return findOffered(content, pair?.slice(LANGUAGE_COOKIE.length + 1));
}

/** The site with its content in this language, or as it is when there is none. */
export function inLanguage(clubSite: ClubSite, language: ClubLanguage | null): ClubSite {
  const content = language && clubSite.translations[language];
  return content ? { ...clubSite, content } : clubSite;
}

/**
 * The link that shows the current page in another language. Every home page is linked by its
 * language, also the default one: `/az` remembers the choice and then opens `/`.
 */
export function toLanguageHref(
  { pathname, search }: { pathname: string; search: string },
  language: ClubLanguage,
  homePath: string,
) {
  if (pathname.replace(/\/$/, "") === homePath.replace(/\/$/, "")) return `/${language}${search}`;
  const params = new URLSearchParams(search);
  params.set(LANGUAGE_PARAM, language);
  return `${pathname}?${params}`;
}

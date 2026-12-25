import type { ClubContent, ClubLanguage } from "~/modules/club-site/model/club-content";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";

/** `?lang=ru` on any page of a club site chooses a language and remembers it. */
export const LANGUAGE_PARAM = "lang";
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

/** The language a link asks for, the same page without the parameter, and the cookie to set. */
export function findLanguageChoice(requestUrl: string, content: ClubContent) {
  const { pathname, searchParams, protocol } = new URL(requestUrl);
  const language = findOffered(content, searchParams.get(LANGUAGE_PARAM));
  if (!language) return null;

  searchParams.delete(LANGUAGE_PARAM);
  const search = searchParams.toString();
  const secure = protocol === "https:" ? "; Secure" : "";
  return {
    language,
    // One slash, so `//other.example` can never become another site.
    location: `${pathname.replace(/^\/+/, "/")}${search && `?${search}`}`,
    cookie: `${LANGUAGE_COOKIE}=${language}; Path=/; Max-Age=${ONE_YEAR_S}; SameSite=Lax${secure}`,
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

/** The link that shows the current page in another language. */
export function toLanguageHref(
  { pathname, search }: { pathname: string; search: string },
  language: ClubLanguage,
) {
  const params = new URLSearchParams(search);
  params.set(LANGUAGE_PARAM, language);
  return `${pathname}?${params}`;
}

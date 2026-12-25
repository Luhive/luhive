import type { MetaDescriptor } from "react-router";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import { LANGUAGE_PARAM } from "~/modules/club-site/model/club-language";
import { toClubPath } from "~/modules/club-site/model/club-site-paths";
import type { ClubBrand, ClubSite } from "~/modules/club-site/model/club-site.types";
import { Routes } from "~/shared/lib/routing/routes";

/** Search engines and link previews always get the public address, also behind the proxy. */
export function toClubOrigin(hostname: string) {
  return `https://${hostname}`;
}

type ClubLanguages = Pick<ClubSite, "hostname" | "defaultLanguage">;

/** The home page in one language. Every language has its own address, so each can be found. */
export function toClubHomeUrl({ hostname, defaultLanguage }: ClubLanguages, language: ClubLanguage) {
  const homeUrl = `${toClubOrigin(hostname)}/`;
  return language === defaultLanguage ? homeUrl : `${homeUrl}?${LANGUAGE_PARAM}=${language}`;
}

/** The home page's addresses by language, for `hreflang`. Empty with only one language. */
export function listClubHomeAlternates(site: ClubLanguages & Pick<ClubSite, "content">) {
  const languages = site.content.languages ?? [];
  if (languages.length === 0) return [];
  return [
    ...languages.map((language) => ({ hrefLang: language, href: toClubHomeUrl(site, language) })),
    { hrefLang: "x-default", href: toClubHomeUrl(site, site.defaultLanguage) },
  ];
}

type SharedPageTagOptions = {
  brand: Pick<ClubBrand, "hostname" | "communitySlug" | "displayName">;
  /** The origins the shared page has built its links with. */
  origins: string[];
  /** The page's own `Routes.community` path. */
  longPath: string;
};

/** Changes every text inside a tag, also inside structured data. */
function mapTexts<Value>(value: Value, change: (text: string) => string): Value {
  if (typeof value === "string") return change(value) as Value;
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, change)) as Value;
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, mapTexts(item, change)]),
  ) as Value;
}

/**
 * The tags of a page shared with luhive.com, as the club's own page: its links lead to the
 * club's address and previews name the club.
 */
export function toClubTags<Tag extends object>(
  tags: Tag[],
  { brand, origins, longPath }: SharedPageTagOptions,
): Tag[] {
  const clubOrigin = toClubOrigin(brand.hostname);
  const communityPath = Routes.community.detail(brand.communitySlug);
  const pageUrl = `${clubOrigin}${toClubPath(longPath, brand.communitySlug)}`;

  const toClubUrl = (text: string) => {
    const origin = origins.find((candidate) => text.startsWith(`${candidate}/`));
    if (!origin) return text;
    const path = text.slice(origin.length);
    if (path === communityPath) return `${clubOrigin}/`;
    if (path === longPath) return pageUrl;
    if (path.startsWith(`${longPath}#`)) return `${pageUrl}${path.slice(longPath.length)}`;
    // The event's share picture is served on every address.
    return path.startsWith(Routes.og.event(brand.communitySlug, "")) ? `${clubOrigin}${path}` : text;
  };

  return tags.map((tag) =>
    "property" in tag && tag.property === "og:site_name"
      ? { ...tag, content: brand.displayName }
      : mapTexts(tag, toClubUrl),
  );
}

type MetaMatch = { id: string; loaderData?: unknown; data?: unknown };

/** The club from the root loader, for a route's `meta`. Null on luhive.com. */
export function findBrandInMatches(matches: (MetaMatch | undefined)[] | undefined) {
  const root = matches?.find((match) => match?.id === "root");
  const rootData = (root?.loaderData ?? root?.data) as { clubBrand?: ClubBrand | null } | undefined;
  return rootData?.clubBrand ?? null;
}

export function toStructuredDataTag(...nodes: object[]): MetaDescriptor {
  return { "script:ld+json": { "@context": "https://schema.org", "@graph": nodes } };
}

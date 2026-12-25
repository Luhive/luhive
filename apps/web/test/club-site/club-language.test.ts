import { describe, expect, it } from "vitest";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import {
  findLanguageChoice,
  findRememberedLanguage,
  inLanguage,
  findHomePathLanguage,
  toClubHomePath,
  toLanguageHref,
} from "~/modules/club-site/model/club-language";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";

const content: ClubContent = { name: "Klub", language: "az", languages: ["az", "en"] };
const clubSite: ClubSite = {
  communityId: "id",
  communitySlug: "club",
  communityName: "Club",
  communityOwnerId: "owner",
  logoUrl: null,
  socialLinks: { whatsapp: null, instagram: null },
  hostname: "club.example.com",
  status: "live",
  template: "deck",
  content,
  defaultLanguage: "az",
  translations: { en: { ...content, name: "Club", language: "en" } },
};

describe("findLanguageChoice", () => {
  it("keeps the page and its other parameters", () => {
    expect(findLanguageChoice("https://club.example.com/talk?a=1&lang=en", content)).toEqual({
      location: "/talk?a=1",
      cookie: "club_language=en; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
    });
  });

  it("never leaves the site", () => {
    const url = "https://club.example.com//evil.example/?lang=en";
    expect(findLanguageChoice(url, content)?.location).toBe("/evil.example/");
  });

  it.each(["/", "/?lang=", "/?lang=ru", "/?lang=en;x"])("has no choice in %s", (path) => {
    expect(findLanguageChoice(`https://club.example.com${path}`, content)).toBeNull();
  });

  it("does nothing on a site in one language", () => {
    expect(findLanguageChoice("https://a.example/?lang=en", { name: "Club" })).toBeNull();
  });
});

describe("the remembered language", () => {
  const inVisitorLanguage = (site: ClubSite, cookie: string | null) =>
    inLanguage(site, findRememberedLanguage(site.content, cookie));

  it("uses the remembered language", () => {
    expect(inVisitorLanguage(clubSite, "a=1; club_language=en").content.name).toBe("Club");
  });

  it.each([null, "", "club_language=ru", "club_language=az", "club_language=__proto__", "x=en"])(
    "uses the default one for %j",
    (cookie) => {
      expect(inVisitorLanguage(clubSite, cookie).content.name).toBe("Klub");
    },
  );
});

describe("toLanguageHref", () => {
  it("changes only the language", () => {
    expect(toLanguageHref({ pathname: "/login", search: "?returnTo=%2Ftalk&lang=az" }, "en", "/")).toBe(
      "/login?returnTo=%2Ftalk&lang=en",
    );
  });

  it("links the home page by its language", () => {
    expect(toLanguageHref({ pathname: "/", search: "?a=1" }, "en", "/")).toBe("/en?a=1");
    expect(toLanguageHref({ pathname: "/en/", search: "" }, "az", "/en")).toBe("/az");
  });
});

describe("the home page's addresses", () => {
  it("has the plain address for the default language only", () => {
    expect(toClubHomePath("az", "az")).toBe("/");
    expect(toClubHomePath("en", "az")).toBe("/en");
  });

  it("finds only the languages the club offers", () => {
    expect(findHomePathLanguage("/en", content)).toBe("en");
    expect(findHomePathLanguage("/en/", content)).toBe("en");
    for (const path of ["/", "/ru", "/en/x", "/english"])
      expect(findHomePathLanguage(path, content)).toBeNull();
  });
});

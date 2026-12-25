import { describe, expect, it } from "vitest";
import { buildClubRobots, buildClubSitemap } from "~/modules/club-site/model/club-sitemap";

const site = {
  hostname: "club.example.com",
  communitySlug: "club",
  content: { name: "Klub", languages: ["az", "en"] as ("az" | "en")[] },
  defaultLanguage: "az" as const,
};

const listAddresses = (sitemap: string) => [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);

describe("buildClubSitemap", () => {
  it("lists every language and public page on the club's own short addresses", () => {
    const sitemap = buildClubSitemap({
      site,
      events: [{ slugOrId: "talk", updatedAt: "2026-12-25T10:00:00+00:00" }],
      announcements: [{ slugOrId: "1", updatedAt: null }],
    });
    expect(listAddresses(sitemap)).toEqual([
      "https://club.example.com/",
      "https://club.example.com/?lang=en",
      "https://club.example.com/events",
      "https://club.example.com/talk",
      "https://club.example.com/announcements/1",
    ]);
    expect(sitemap).toContain("<lastmod>2026-12-25T10:00:00.000Z</lastmod>");
    expect(sitemap).toContain('hreflang="x-default" href="https://club.example.com/"');
  });

  it("has one home page and no language links on a site in one language", () => {
    const sitemap = buildClubSitemap({
      site: { ...site, content: { name: "Club" } },
      events: [{ slugOrId: "a&b", updatedAt: null }],
      announcements: [],
    });
    expect(listAddresses(sitemap)[0]).toBe("https://club.example.com/");
    expect(sitemap).not.toContain("hreflang");
    expect(sitemap).toContain("a&amp;b");
  });
});

describe("buildClubRobots", () => {
  it("lets everybody in and points at the club's own sitemap", () => {
    const robots = buildClubRobots("club.example.com");
    expect(robots.match(/User-agent/g)).toHaveLength(1);
    expect(robots).toContain("Sitemap: https://club.example.com/sitemap.xml");
  });
});

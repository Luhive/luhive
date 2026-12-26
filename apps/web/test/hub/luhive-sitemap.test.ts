import { describe, expect, it } from "vitest";
import staticSitemap from "~/assets/seo/luhive-sitemap.xml?raw";
import { buildLuhiveSitemap } from "~/modules/hub/model/luhive-sitemap";

const sitemap = buildLuhiveSitemap({
  staticSitemap,
  communities: [
    { id: "1", slug: "open", updatedAt: "2026-01-01T10:00:00" },
    { id: "2", slug: "moved", updatedAt: "2026-12-01T10:00:00" },
  ],
  events: [
    { slugOrId: "talk", communityId: "1", updatedAt: "2026-02-01T10:00:00+00:00" },
    { slugOrId: "party", communityId: "2", updatedAt: "2026-12-02T10:00:00+00:00" },
    { slugOrId: "secret", communityId: "hidden", updatedAt: "2026-12-03T10:00:00+00:00" },
  ],
  movedCommunityIds: ["2"],
  recapElements: [],
});
const addresses = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);

describe("buildLuhiveSitemap", () => {
  it("lists the hub, the communities on Luhive and their events", () => {
    expect(addresses.slice(-3)).toEqual([
      "https://luhive.com/hub",
      "https://luhive.com/c/open",
      "https://luhive.com/c/open/talk",
    ]);
    expect(sitemap.trimEnd().endsWith("</urlset>")).toBe(true);
  });

  it("leaves out moved and hidden communities with their events", () => {
    expect(sitemap).not.toMatch(/moved|party|secret/);
  });

  it("leaves out account pages", () => {
    expect(sitemap).not.toMatch(/login|signup|forgot-password|\/auth\//);
  });

  it("dates the hub and the community by their newest event", () => {
    expect(sitemap.match(/<lastmod>2026-02-01T10:00:00.000Z<\/lastmod>/g)).toHaveLength(3);
  });
});

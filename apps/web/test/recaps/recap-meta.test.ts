import { describe, expect, it } from "vitest";
import { recapDetailMeta, recapListMeta } from "~/modules/recaps/model/recap-meta";
import { buildRecapSitemapElements } from "~/modules/recaps/model/recap-sitemap";
import { listRecapItems, toRecapArticle } from "~/modules/recaps/model/recap-views";
import type { Recap, RecapLanguage } from "~/modules/recaps/model/recap.types";
import { azText, buildRecap } from "./build-recap";

const both = buildRecap("both", { eventSlug: "talk", updatedOn: "2026-12-30" });
const onlyAz = buildRecap("only-az", { text: { az: azText } });
const draft = buildRecap("hidden", { status: "draft", publishedOn: undefined });

function readDetailTags(recap: Recap, language: RecapLanguage) {
  return recapDetailMeta({ data: { recap: toRecapArticle(recap, language)! } });
}

describe("recapDetailMeta", () => {
  const tags = readDetailTags(both, "az");

  it("has its own canonical address and one for each language", () => {
    expect(tags).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://luhive.com/az/recaps/both",
    });
    expect(tags.filter((tag) => "hrefLang" in tag)).toMatchObject([
      { hrefLang: "en", href: "https://luhive.com/recaps/both" },
      { hrefLang: "az", href: "https://luhive.com/az/recaps/both" },
      { hrefLang: "x-default", href: "https://luhive.com/recaps/both" },
    ]);
  });

  it("does not point to a language that is missing", () => {
    expect(readDetailTags(onlyAz, "az").some((tag) => "hrefLang" in tag)).toBe(false);
  });

  it("describes the article to machines", () => {
    const structuredData = tags.find((tag) => "script:ld+json" in tag);
    expect(structuredData).toMatchObject({
      "script:ld+json": {
        "@graph": [
          {
            "@type": "Article",
            headline: "Söhbət",
            inLanguage: "az",
            datePublished: "2026-12-28",
            dateModified: "2026-12-30",
            image: ["https://luhive.com/recap-photos/both/cover.jpg"],
            about: [
              { "@id": "https://luhive.com/c/club#organization" },
              { "@id": "https://luhive.com/c/club/talk#event" },
            ],
          },
        ],
      },
    });
  });

  it("hides a draft from search engines", () => {
    expect(readDetailTags(draft, "en")).toContainEqual({ name: "robots", content: "noindex" });
    expect(tags).not.toContainEqual({ name: "robots", content: "noindex" });
  });
});

describe("recapListMeta", () => {
  const readRobots = (recaps: Recap[]) =>
    recapListMeta({
      data: { language: "en", languages: ["en"], recaps: listRecapItems(recaps, "en") },
    }).filter((tag) => "name" in tag && tag.name === "robots");

  it("is hidden from search engines until something is published", () => {
    expect(readRobots([])).toHaveLength(1);
    expect(readRobots([draft])).toHaveLength(1);
    expect(readRobots([both, draft])).toHaveLength(0);
  });
});

describe("buildRecapSitemapElements", () => {
  it("is empty with nothing published", () => {
    expect(buildRecapSitemapElements([draft])).toEqual([]);
  });

  it("lists every published language with its last change", () => {
    const sitemap = buildRecapSitemapElements([both, onlyAz, draft]).join("\n");
    expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)).toEqual([
      "https://luhive.com/recaps",
      "https://luhive.com/az/recaps",
      "https://luhive.com/recaps/both",
      "https://luhive.com/az/recaps/both",
      "https://luhive.com/az/recaps/only-az",
    ]);
    expect(sitemap.match(/<lastmod>2026-12-30T/g)).toHaveLength(4);
    expect(sitemap.match(/<lastmod>2026-12-28T/g)).toHaveLength(1);
  });

  it("lists only the languages that exist", () => {
    const sitemap = buildRecapSitemapElements([onlyAz]).join("\n");
    expect(sitemap).not.toMatch(/luhive\.com\/recaps|hreflang/);
  });
});

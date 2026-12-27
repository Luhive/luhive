import { describe, expect, it } from "vitest";
import { blogListMeta, blogPostMeta } from "~/modules/blog/model/blog-meta";
import { buildBlogSitemapElements } from "~/modules/blog/model/blog-sitemap";
import { listBlogItems, toBlogArticle } from "~/modules/blog/model/blog-views";
import type { BlogLanguage, BlogPost } from "~/modules/blog/model/blog.types";
import { azText, buildPost, enText } from "./build-post";

const both = buildPost("both", { eventSlug: "talk", updatedOn: "2026-12-30" });
const onlyAz = buildPost("only-az", { text: { az: azText } });
const draft = buildPost("hidden", { status: "draft", publishedOn: undefined });

const NO_INDEX = { name: "robots", content: "noindex" };

function readPostTags(post: BlogPost, language: BlogLanguage) {
  return blogPostMeta({ data: { post: toBlogArticle(post, language)! } });
}

function readArticle(tags: ReturnType<typeof readPostTags>) {
  const tag = tags.find((candidate) => "script:ld+json" in candidate) as {
    "script:ld+json": { "@graph": Record<string, unknown>[] };
  };
  return tag["script:ld+json"]["@graph"][0];
}

describe("blogPostMeta", () => {
  const tags = readPostTags(both, "az");

  it("has its own canonical address and one for each language", () => {
    expect(tags).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://luhive.com/az/blog/both",
    });
    expect(tags.filter((tag) => "hrefLang" in tag)).toMatchObject([
      { hrefLang: "en", href: "https://luhive.com/blog/both" },
      { hrefLang: "az", href: "https://luhive.com/az/blog/both" },
      { hrefLang: "x-default", href: "https://luhive.com/blog/both" },
    ]);
  });

  it("does not point to a language that is missing", () => {
    expect(readPostTags(onlyAz, "az").some((tag) => "hrefLang" in tag)).toBe(false);
  });

  it("describes the post to machines", () => {
    expect(readArticle(tags)).toMatchObject({
      "@type": "BlogPosting",
      isPartOf: { "@id": "https://luhive.com/az/blog#blog" },
      headline: "Söhbət",
      inLanguage: "az",
      datePublished: "2026-12-28",
      dateModified: "2026-12-30",
      image: ["https://luhive.com/blog-photos/both/cover.jpg"],
      about: [
        { "@id": "https://luhive.com/c/club#organization" },
        { "@id": "https://luhive.com/c/club/talk#event" },
      ],
    });
  });

  it("describes the event with what the recap knows", () => {
    const text = { en: { ...enText, speakers: [{ name: "Speaker" }] } };
    const post = buildPost("told", { eventSlug: "talk", text });
    expect(readArticle(readPostTags(post, "en"))).toMatchObject({
      about: [
        {},
        {
          "@type": "Event",
          description: "One line.",
          image: "https://luhive.com/blog-photos/told/cover.jpg",
          eventStatus: "https://schema.org/EventScheduled",
          performer: [{ "@type": "Person", name: "Speaker" }],
        },
      ],
    });
  });

  it("shares an image of its own, with a new address after a change", () => {
    expect(tags).toContainEqual({
      property: "og:image",
      content: "https://luhive.com/api/og/blog/az/both?v=2026-12-30",
    });
  });

  it("uses the search description, or the short summary without one", () => {
    const described = buildPost("described", {
      text: { az: { ...azText, searchDescription: "Bakıda söhbət" } },
    });
    const readDescription = (post: BlogPost) =>
      readPostTags(post, "az").find((tag) => "name" in tag && tag.name === "description");
    expect(readDescription(described)).toMatchObject({ content: "Bakıda söhbət" });
    expect(readDescription(both)).toMatchObject({ content: azText.shortSummary });
  });

  it("hides a draft from search engines", () => {
    expect(readPostTags(draft, "en")).toContainEqual(NO_INDEX);
    expect(tags).not.toContainEqual(NO_INDEX);
  });
});

describe("blogListMeta", () => {
  const readTags = (posts: BlogPost[]) =>
    blogListMeta({
      data: {
        language: "en",
        languages: ["en"],
        posts: listBlogItems(posts, "en"),
        communityLogos: Promise.resolve({}),
        isNewsletterOpen: false,
      },
    });

  it("shares an image of the list, with a new address after a change", () => {
    expect(readTags([both, buildPost("older")])).toContainEqual({
      property: "og:image",
      content: "https://luhive.com/api/og/blog/en?v=2026-12-30",
    });
  });

  it("is hidden from search engines until something is published", () => {
    expect(readTags([])).toContainEqual(NO_INDEX);
    expect(readTags([draft])).toContainEqual(NO_INDEX);
    expect(readTags([both, draft])).not.toContainEqual(NO_INDEX);
  });
});

describe("buildBlogSitemapElements", () => {
  it("is empty with nothing published", () => {
    expect(buildBlogSitemapElements([draft])).toEqual([]);
  });

  it("lists every published language with its last change", () => {
    const sitemap = buildBlogSitemapElements([both, onlyAz, draft]).join("\n");
    expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)).toEqual([
      "https://luhive.com/blog",
      "https://luhive.com/az/blog",
      "https://luhive.com/blog/both",
      "https://luhive.com/az/blog/both",
      "https://luhive.com/az/blog/only-az",
    ]);
    expect(sitemap.match(/<lastmod>2026-12-30T/g)).toHaveLength(4);
    expect(sitemap.match(/<lastmod>2026-12-28T/g)).toHaveLength(1);
  });

  it("lists only the languages that exist", () => {
    const sitemap = buildBlogSitemapElements([onlyAz]).join("\n");
    expect(sitemap).not.toMatch(/luhive\.com\/blog|hreflang/);
  });
});

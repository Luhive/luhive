import { describe, expect, it } from "vitest";
import { blogListMeta, blogPostMeta } from "~/modules/blog/model/blog-meta";
import { buildBlogSitemapElements } from "~/modules/blog/model/blog-sitemap";
import { listBlogItems, toBlogArticle } from "~/modules/blog/model/blog-views";
import type { BlogLanguage, BlogListLoaderData, BlogPost } from "~/modules/blog/model/blog.types";
import { azText, buildGuide, buildRecap } from "./build-post";

const both = buildRecap("both", { eventSlug: "talk", updatedOn: "2026-12-30" });
const onlyAz = buildRecap("only-az", { text: { az: azText } });
const draft = buildRecap("hidden", { status: "draft", publishedOn: undefined });
const guide = buildGuide("guide");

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

  it("describes a recap to machines", () => {
    expect(readArticle(tags)).toMatchObject({
      "@type": "BlogPosting",
      isPartOf: { "@id": "https://luhive.com/az/blog#blog" },
      articleSection: "Tədbirdən qalanlar",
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

  it("claims no photo, place or community for a guide without them", () => {
    const article = readArticle(readPostTags(guide, "en"));
    expect(article).toMatchObject({ articleSection: "Guides", datePublished: "2026-12-26" });
    for (const field of ["image", "about", "contentLocation", "mentions"])
      expect(article).not.toHaveProperty(field);
  });

  it("shares a post without photos with the picture of Luhive", () => {
    expect(readPostTags(guide, "en")).toContainEqual({
      property: "og:image",
      content: "https://luhive.com/ogimage.png",
    });
  });

  it("hides a draft from search engines", () => {
    expect(readPostTags(draft, "en")).toContainEqual(NO_INDEX);
    expect(tags).not.toContainEqual(NO_INDEX);
  });
});

describe("blogListMeta", () => {
  const readTags = (posts: BlogPost[], changes: Partial<BlogListLoaderData> = {}) =>
    blogListMeta({
      data: {
        language: "en",
        languages: ["en"],
        categories: ["recap", "guide"],
        selectedCategory: null,
        posts: listBlogItems(posts, "en"),
        ...changes,
      },
    });

  it("is hidden from search engines until something is published", () => {
    expect(readTags([])).toContainEqual(NO_INDEX);
    expect(readTags([draft])).toContainEqual(NO_INDEX);
    expect(readTags([both, draft])).not.toContainEqual(NO_INDEX);
  });

  it("keeps the address without a filter as the canonical one", () => {
    expect(readTags([guide], { selectedCategory: "guide" })).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://luhive.com/blog",
    });
  });
});

describe("buildBlogSitemapElements", () => {
  it("is empty with nothing published", () => {
    expect(buildBlogSitemapElements([draft])).toEqual([]);
  });

  it("lists every published language with its last change", () => {
    const sitemap = buildBlogSitemapElements([both, onlyAz, guide, draft]).join("\n");
    expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)).toEqual([
      "https://luhive.com/blog",
      "https://luhive.com/az/blog",
      "https://luhive.com/blog/both",
      "https://luhive.com/az/blog/both",
      "https://luhive.com/az/blog/only-az",
      "https://luhive.com/blog/guide",
    ]);
    expect(sitemap.match(/<lastmod>2026-12-30T/g)).toHaveLength(4);
    expect(sitemap.match(/<lastmod>2026-12-28T/g)).toHaveLength(1);
    expect(sitemap.match(/<lastmod>2026-12-26T/g)).toHaveLength(1);
  });

  it("lists only the languages that exist", () => {
    const sitemap = buildBlogSitemapElements([onlyAz]).join("\n");
    expect(sitemap).not.toMatch(/luhive\.com\/blog|hreflang/);
  });
});

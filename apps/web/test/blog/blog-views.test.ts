import { describe, expect, it } from "vitest";
import { parseBlogBody } from "~/modules/blog/model/blog-body";
import { formatBlogDate } from "~/modules/blog/model/blog-labels";
import {
  listBlogItems,
  listPostLinks,
  pickLatestPhotos,
  sortPosts,
  toBlogArticle,
} from "~/modules/blog/model/blog-views";
import { azText, buildPost, enText } from "./build-post";

const both = buildPost("both");
const onlyAz = buildPost("only-az", { eventDate: "2026-12-27", text: { az: azText } });
const onlyEn = buildPost("only-en", { eventDate: "2026-11-01", text: { en: enText } });

it("sorts the newest event first", () => {
  expect(sortPosts([onlyEn, both, onlyAz]).map(({ slug }) => slug)).toEqual([
    "only-az",
    "both",
    "only-en",
  ]);
});

it("lists only what is written in the language", () => {
  const posts = [both, onlyAz, onlyEn];
  expect(listBlogItems(posts, "en").map(({ slug }) => slug)).toEqual(["both", "only-en"]);
  expect(listBlogItems(posts, "az").map(({ slug }) => slug)).toEqual(["both", "only-az"]);
});

it("picks the newest covers first, then other photos to fill up", () => {
  const photo = { file: "photo-1.jpg", width: 1600, height: 1200, alt: { en: "Room", az: "Otaq" } };
  const items = listBlogItems([buildPost("new", { photos: [photo] }), buildPost("old")], "en");
  const pick = (count: number) => pickLatestPhotos(items, count).map(({ src }) => src);
  expect(pick(2)).toEqual(["/blog-photos/new/cover.jpg", "/blog-photos/old/cover.jpg"]);
  expect(pick(4)).toHaveLength(3);
  expect(pick(4)[2]).toBe("/blog-photos/new/photo-1.jpg");
});

it("links to the English text, or else to the one there is", () => {
  expect(listPostLinks([both, onlyAz]).map(({ language }) => language)).toEqual(["en", "az"]);
});

it("has no article in a language without a text", () => {
  expect(toBlogArticle(onlyAz, "en")).toBeNull();
  expect(toBlogArticle(onlyAz, "az")).toMatchObject({ languages: ["az"], title: "Söhbət" });
});

describe("formatBlogDate", () => {
  it("writes the date in each language", () => {
    expect(formatBlogDate("2026-12-05", "en")).toBe("December 5, 2026");
    expect(formatBlogDate("2026-12-05", "az")).toBe("5 dekabr 2026");
  });
});

it("splits the body into headings and paragraphs", () => {
  expect(parseBlogBody("\n  One\n  line.\n\n  ## Next\n\n\n  Two.\n")).toEqual([
    { kind: "paragraph", text: "One line." },
    { kind: "heading", text: "Next" },
    { kind: "paragraph", text: "Two." },
  ]);
});

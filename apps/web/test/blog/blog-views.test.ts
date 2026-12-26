import { describe, expect, it } from "vitest";
import { parseBlogBody } from "~/modules/blog/model/blog-body";
import { formatBlogDate } from "~/modules/blog/model/blog-labels";
import {
  listBlogItems,
  listPostLinks,
  listUsedCategories,
  sortPosts,
  toBlogArticle,
} from "~/modules/blog/model/blog-views";
import { azText, buildGuide, buildRecap, enText } from "./build-post";

const both = buildRecap("both");
const onlyAz = buildRecap("only-az", { eventDate: "2026-12-27", text: { az: azText } });
const onlyEn = buildRecap("only-en", { eventDate: "2026-11-01", text: { en: enText } });
const guide = buildGuide("guide");

it("sorts a recap by its event and a guide by its publishing date", () => {
  expect(sortPosts([onlyEn, both, guide, onlyAz]).map(({ slug }) => slug)).toEqual([
    "only-az",
    "guide",
    "both",
    "only-en",
  ]);
});

it("lists only what is written in the language", () => {
  const posts = [both, onlyAz, onlyEn];
  expect(listBlogItems(posts, "en").map(({ slug }) => slug)).toEqual(["both", "only-en"]);
  expect(listBlogItems(posts, "az").map(({ slug }) => slug)).toEqual(["both", "only-az"]);
});

it("offers only the categories that have a post in the language", () => {
  const posts = [guide, both];
  expect(listUsedCategories(listBlogItems(posts, "en"))).toEqual(["recap", "guide"]);
  expect(listUsedCategories(listBlogItems(posts, "az"))).toEqual(["recap"]);
});

it("links to the English text, or else to the one there is", () => {
  expect(listPostLinks([both, onlyAz]).map(({ language }) => language)).toEqual(["en", "az"]);
});

describe("toBlogArticle", () => {
  it("is null in a language without a text", () => {
    expect(toBlogArticle(onlyAz, "en")).toBeNull();
    expect(toBlogArticle(onlyAz, "az")).toMatchObject({ languages: ["az"], title: "Söhbət" });
  });

  it("shows the date of the event for a recap", () => {
    expect(toBlogArticle(both, "en")).toMatchObject({ date: "2026-12-25", publishedOn: "2026-12-28" });
  });

  it("makes do without photos, a community and a longer summary", () => {
    expect(toBlogArticle(guide, "en")).toMatchObject({
      date: "2026-12-26",
      cover: null,
      photos: [],
      community: null,
      place: null,
      summary: "One line.",
    });
  });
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

import { describe, expect, it } from "vitest";
import { blogPostSchema } from "~/modules/blog/model/blog-schema";
import { azText, enText, guideContent, recapContent } from "./build-post";

function listProblems(content: object) {
  const { error } = blogPostSchema.safeParse(content);
  return error?.issues.map(({ path }) => path.join(".")) ?? [];
}

describe("a recap", () => {
  it("is valid in both languages, or in one", () => {
    expect(listProblems(recapContent)).toEqual([]);
    expect(listProblems({ ...recapContent, text: { az: azText } })).toEqual([]);
  });

  it.each([
    ["no text", { text: {} }, "text"],
    ["no publishing date when published", { publishedOn: undefined }, "publishedOn"],
    ["a publishing date before the event", { publishedOn: "2026-12-24" }, "publishedOn"],
    ["a change before it was published", { updatedOn: "2026-12-27" }, "updatedOn"],
    ["a date that does not exist", { eventDate: "2026-02-30" }, "eventDate"],
    ["no event date", { eventDate: undefined }, "eventDate"],
    ["no community", { community: undefined }, "community"],
    ["no cover", { cover: undefined }, "cover"],
    ["two takeaways", { text: { en: { ...enText, takeaways: ["a", "b"] } } }, "text.en.takeaways"],
    [
      "a photo without a description in one of the languages",
      { cover: { ...recapContent.cover, alt: { en: "People" } } },
      "cover.alt.az",
    ],
  ])("is not valid with %s", (_, changes, path) => {
    expect(listProblems({ ...recapContent, ...changes })).toEqual([path]);
  });

  it("is not valid with a misspelled field", () => {
    expect(listProblems({ ...recapContent, eventslug: "talk" })).toHaveLength(1);
  });
});

describe("a story or a guide", () => {
  it("needs no event, place, community or photo", () => {
    expect(listProblems(guideContent)).toEqual([]);
    expect(listProblems({ ...guideContent, category: "story" })).toEqual([]);
  });

  it("can name a community", () => {
    const { community } = recapContent;
    expect(listProblems({ ...guideContent, category: "story", community })).toEqual([]);
  });

  it.each([
    ["no publishing date, even as a draft", { status: "draft", publishedOn: undefined }, "publishedOn"],
    ["no body", { text: { en: { title: "How to", shortSummary: "One line." } } }, "text.en.body"],
    ["photos without a cover", { photos: [recapContent.cover], text: { en: { ...guideContent.text.en } } }, "cover"],
  ])("is not valid with %s", (_, changes, path) => {
    expect(listProblems({ ...guideContent, ...changes })).toEqual([path]);
  });

  it("is not valid with the fields of an event", () => {
    expect(listProblems({ ...guideContent, eventDate: "2026-12-25" })).toHaveLength(1);
  });
});

it("needs a category that exists", () => {
  expect(listProblems({ ...guideContent, category: "news" })).toEqual(["category"]);
});

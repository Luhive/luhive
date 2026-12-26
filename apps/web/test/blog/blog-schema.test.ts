import { describe, expect, it } from "vitest";
import { blogPostSchema } from "~/modules/blog/model/blog-schema";
import { azText, enText, validContent } from "./build-post";

function listProblems(changes: object) {
  const { error } = blogPostSchema.safeParse({ ...validContent, ...changes });
  return error?.issues.map(({ path }) => path.join(".")) ?? [];
}

describe("blogPostSchema", () => {
  it("accepts a post in both languages, or in one", () => {
    expect(listProblems({})).toEqual([]);
    expect(listProblems({ text: { az: azText } })).toEqual([]);
  });

  it.each([
    ["no text", { text: {} }, "text"],
    ["a published post without its date", { publishedOn: undefined }, "publishedOn"],
    ["a post published before the event", { publishedOn: "2026-12-24" }, "publishedOn"],
    ["a change before the post was published", { updatedOn: "2026-12-27" }, "updatedOn"],
    ["a date that does not exist", { eventDate: "2026-02-30" }, "eventDate"],
    ["no community", { community: undefined }, "community"],
    ["no cover", { cover: undefined }, "cover"],
    ["two takeaways", { text: { en: { ...enText, takeaways: ["a", "b"] } } }, "text.en.takeaways"],
    [
      "a photo without a description in one of the languages",
      { cover: { ...validContent.cover, alt: { en: "People" } } },
      "cover.alt.az",
    ],
  ])("rejects %s", (_, changes, path) => {
    expect(listProblems(changes)).toEqual([path]);
  });

  it("rejects a misspelled field", () => {
    expect(listProblems({ eventslug: "talk" })).toHaveLength(1);
  });
});

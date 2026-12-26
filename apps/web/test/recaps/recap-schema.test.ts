import { describe, expect, it } from "vitest";
import { recapSchema } from "~/modules/recaps/model/recap-schema";
import { azText, enText, validContent } from "./build-recap";

function listProblems(changes: object) {
  const { error } = recapSchema.safeParse({ ...validContent, ...changes });
  return error?.issues.map(({ path }) => path.join(".")) ?? [];
}

describe("recapSchema", () => {
  it("accepts a recap in both languages, or in one", () => {
    expect(listProblems({})).toEqual([]);
    expect(listProblems({ text: { az: azText } })).toEqual([]);
  });

  it.each([
    ["no text", { text: {} }, "text"],
    ["a published recap without its date", { publishedOn: undefined }, "publishedOn"],
    ["a recap published before the event", { publishedOn: "2026-12-24" }, "publishedOn"],
    ["a change before the recap was published", { updatedOn: "2026-12-27" }, "updatedOn"],
    ["a date that does not exist", { eventDate: "2026-02-30" }, "eventDate"],
    ["no community", { community: undefined }, "community"],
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
    expect(recapSchema.safeParse({ ...validContent, eventslug: "talk" }).success).toBe(false);
  });
});

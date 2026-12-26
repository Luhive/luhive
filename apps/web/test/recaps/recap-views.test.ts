import { describe, expect, it } from "vitest";
import { parseRecapBody } from "~/modules/recaps/model/recap-body";
import { formatRecapDate } from "~/modules/recaps/model/recap-labels";
import {
  listRecapItems,
  listRecapLinks,
  sortRecaps,
  toRecapArticle,
} from "~/modules/recaps/model/recap-views";
import { azText, buildRecap, enText } from "./build-recap";

const both = buildRecap("both");
const onlyAz = buildRecap("only-az", { eventDate: "2026-12-26", text: { az: azText } });
const onlyEn = buildRecap("only-en", { eventDate: "2026-11-01", text: { en: enText } });

it("sorts the newest event first", () => {
  expect(sortRecaps([onlyEn, both, onlyAz]).map(({ slug }) => slug)).toEqual([
    "only-az",
    "both",
    "only-en",
  ]);
});

it("lists only what is written in the language", () => {
  const recaps = [both, onlyAz, onlyEn];
  expect(listRecapItems(recaps, "en").map(({ slug }) => slug)).toEqual(["both", "only-en"]);
  expect(listRecapItems(recaps, "az").map(({ slug }) => slug)).toEqual(["both", "only-az"]);
});

it("links to the English text, or else to the one there is", () => {
  expect(listRecapLinks([both, onlyAz]).map(({ language }) => language)).toEqual(["en", "az"]);
});

it("has no article in a language without a text", () => {
  expect(toRecapArticle(onlyAz, "en")).toBeNull();
  expect(toRecapArticle(onlyAz, "az")).toMatchObject({ languages: ["az"], title: "Söhbət" });
});

describe("formatRecapDate", () => {
  it("writes the date in each language", () => {
    expect(formatRecapDate("2026-12-05", "en")).toBe("December 5, 2026");
    expect(formatRecapDate("2026-12-05", "az")).toBe("5 dekabr 2026");
  });
});

it("splits the body into headings and paragraphs", () => {
  expect(parseRecapBody("\n  One\n  line.\n\n  ## Next\n\n\n  Two.\n")).toEqual([
    { kind: "paragraph", text: "One line." },
    { kind: "heading", text: "Next" },
    { kind: "paragraph", text: "Two." },
  ]);
});

import { describe, expect, it, vi } from "vitest";
import { meta } from "~/routes/club/events-index";

// Only the tab title is tested here, not the page.
vi.mock("~/routes/web/events-index", () => ({ default: () => null }));

describe("the tab title of a club's events", () => {
  it("uses the club's short name", () => {
    const root = { id: "root", loaderData: {
      clubBrand: { displayName: "Club", communityName: "The Club", hostname: "club.example.com" },
    } };
    const tags = meta({ matches: [undefined, root] });
    expect(tags).toContainEqual({ title: "Events - Club" });
    expect(tags).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://club.example.com/events",
    });
  });
});

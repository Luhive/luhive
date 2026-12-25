import { describe, expect, it } from "vitest";
import { getUmamiSite } from "~/shared/lib/analytics/umami-site";

describe("getUmamiSite", () => {
  const luhive = { hostUrl: "https://luhive.com", tag: "main", domains: "luhive.com" };

  it("counts a club's visits on its own address", () => {
    expect(getUmamiSite("club.luhive.com")).toEqual({
      hostUrl: "https://club.luhive.com",
      tag: "club",
      domains: "club.luhive.com",
    });
  });

  it.each([undefined, "club.localhost", "club.example.com", "notluhive.com"])(
    "keeps Luhive's setup, which counts only luhive.com, for %s",
    (hostname) => {
      expect(getUmamiSite(hostname)).toEqual(luhive);
    },
  );
});

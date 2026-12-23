import { describe, expect, it } from "vitest";
import { toPublicUrl } from "~/modules/club-site/model/public-url";

const clubAddress = { communitySlug: "club", hostname: "club.example.com" };

function url(pathname: string, address: typeof clubAddress | null, luhiveOrigin = "https://luhive.com") {
  return toPublicUrl(pathname, { luhiveOrigin, clubAddress: address });
}

describe("toPublicUrl", () => {
  it.each(["/c/club", "/c/club/my-event"])("keeps %s on Luhive without an own address", (path) => {
    expect(url(path, null)).toBe(`https://luhive.com${path}`);
  });

  it.each([
    ["/c/club", ""],
    ["/c/club/events", "/events"],
    ["/c/club/my-event", "/my-event"],
    ["/c/club/my-event/register", "/my-event/register"],
    // No short address, but the club's hostname serves it.
    ["/c/club/admin-invite/1", "/c/club/admin-invite/1"],
  ])("links %s to the club's address", (path, expected) => {
    expect(url(path, clubAddress)).toBe(`https://club.example.com${expected}`);
  });

  it.each(["/c/club-two", "/c/other/my-event"])("keeps another community's %s on Luhive", (path) => {
    expect(url(path, clubAddress)).toBe(`https://luhive.com${path}`);
  });

  it("keeps the port on localhost", () => {
    const local = { communitySlug: "club", hostname: "club.localhost" };
    expect(url("/c/club/my-event", local, "http://localhost:5180")).toBe("http://club.localhost:5180/my-event");
  });
});

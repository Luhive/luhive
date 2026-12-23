import { describe, expect, it } from "vitest";
import { findClubPageRedirect, toPublicUrl } from "~/modules/club-site/model/public-url";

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

describe("findClubPageRedirect", () => {
  function redirectFor(path: string, method = "GET") {
    const { pathname, search } = new URL(path, "https://luhive.com");
    return findClubPageRedirect({
      method,
      pathname,
      search,
      clubAddress,
      luhiveOrigin: "https://luhive.com",
    });
  }

  it.each([
    ["/c/club", ""],
    ["/c/club/", ""],
    ["/c/club/events", "/events"],
    ["/c/club/my-event?utm_source=hub", "/my-event?utm_source=hub"],
    ["/c/club/my-event/invite/accept?token=1", "/my-event/invite/accept?token=1"],
    ["/c/club/my-event?_routes=root", "/my-event"],
  ])("sends %s to the club's address", (path, expected) => {
    expect(redirectFor(path)).toBe(`https://club.example.com${expected}`);
  });

  it.each([
    "/c/club/admin-invite/1",
    "/c/club/collaboration-invite/1",
    "/c/club/my-event/collaboration",
    "/c/club/announcements/new",
    "/c/club-two",
  ])("keeps %s on Luhive", (path) => {
    expect(redirectFor(path)).toBeNull();
  });

  it("never redirects a form", () => {
    expect(redirectFor("/c/club/my-event", "POST")).toBeNull();
  });
});

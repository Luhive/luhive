import { describe, expect, it } from "vitest";
import { findClubAddressRedirect } from "~/modules/club-site/model/club-site-paths";
import type { ClubSiteStatus } from "~/modules/club-site/model/club-site.types";

const LUHIVE_ORIGIN = "https://luhive.com";

function findRedirect(
  path: string,
  { method = "GET", status = "live" }: { method?: string; status?: ClubSiteStatus } = {},
) {
  const { pathname, search } = new URL(path, "https://club.example.com");
  return findClubAddressRedirect({
    method,
    pathname,
    search,
    clubSite: { communitySlug: "club", status },
    luhiveOrigin: LUHIVE_ORIGIN,
  });
}

describe("findClubAddressRedirect", () => {
  it.each(["/", "/hub", "/hub/"])("sends %s to the community page on the same address", (path) => {
    expect(findRedirect(path)).toBe("/c/club");
  });

  it.each(["/c/club", "/c/club/", "/c/club/events", "/c/club/my-event/register"])(
    "serves the club's own page %s",
    (path) => {
      expect(findRedirect(path)).toBeNull();
    },
  );

  it.each([
    "/login",
    "/signup",
    "/logout",
    "/auth/verify?code=abc",
    "/auth/verify-otp",
    "/api/current-user",
    "/profile",
    "/certificate/abcd1234",
    "/privacy-policy",
    "/terms-of-service",
    "/unsubscribe?token=abc",
    "/stats.js",
  ])("serves the shared page %s", (path) => {
    expect(findRedirect(path)).toBeNull();
  });

  it.each([
    "/dashboard/club",
    "/c/other",
    "/c/club-two",
    "/c",
    "/app",
    "/hub-legacy",
    "/create-community",
    "/login-help",
    "/apis",
  ])("sends %s to the same path on luhive.com", (path) => {
    expect(findRedirect(path)).toBe(`${LUHIVE_ORIGIN}${path}`);
  });

  it("keeps the query string", () => {
    expect(findRedirect("/?utm_source=ig")).toBe("/c/club?utm_source=ig");
    expect(findRedirect("/dashboard/club?tab=a&b=1")).toBe(
      `${LUHIVE_ORIGIN}/dashboard/club?tab=a&b=1`,
    );
  });

  it("drops the parameter React Router adds to data requests", () => {
    expect(findRedirect("/dashboard/club?_routes=root&tab=a")).toBe(
      `${LUHIVE_ORIGIN}/dashboard/club?tab=a`,
    );
    expect(findRedirect("/hub?_routes=root")).toBe("/c/club");
  });

  it("treats HEAD like GET", () => {
    expect(findRedirect("/", { method: "HEAD" })).toBe("/c/club");
  });

  it.each(["POST", "PUT", "PATCH", "DELETE"])("lets %s through on every path", (method) => {
    for (const path of ["/", "/dashboard/club", "/c/other", "/login"]) {
      expect(findRedirect(path, { method })).toBeNull();
      expect(findRedirect(path, { method, status: "off" })).toBeNull();
    }
  });

  it("serves a draft like a live site", () => {
    expect(findRedirect("/c/club", { status: "draft" })).toBeNull();
    expect(findRedirect("/", { status: "draft" })).toBe("/c/club");
  });

  it.each(["/", "/c/club/my-event", "/login", "/dashboard/club"])(
    "sends %s to the community page on luhive.com when the site is off",
    (path) => {
      expect(findRedirect(path, { status: "off" })).toBe(`${LUHIVE_ORIGIN}/c/club`);
    },
  );
});

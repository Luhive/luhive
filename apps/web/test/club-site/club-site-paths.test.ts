import { describe, expect, it } from "vitest";
import {
  findClubAddressRedirect,
  findClubShortPath,
  LUHIVE_SEGMENTS,
} from "~/modules/club-site/model/club-site-paths";
import routes from "~/routes";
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
  it.each(["/hub", "/hub/", "/c/club", "/c/club/"])("sends %s to the club's home page", (path) => {
    expect(findRedirect(path)).toBe("/");
  });

  it.each([
    "/",
    "/?utm_source=ig",
    "/events",
    "/my-event",
    "/my-event/",
    "/my-event/register?invite=abc",
    "/my-event/join/code123",
    "/my-event/invite/accept?token=abc",
    "/announcements/abc",
    "/login-help",
    "/c/club/announcements/new",
    "/c/club/admin-invite/abc",
    "/c/club/my-event/collaboration",
  ])(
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
    "/recaps",
    "/recaps/a-recap",
    "/az/recaps",
    "/az/recaps/a-recap",
    "/create-community",
    "/dashboard",
    "/branding",
  ])("sends %s to the same path on luhive.com", (path) => {
    expect(findRedirect(path)).toBe(`${LUHIVE_ORIGIN}${path}`);
  });

  it.each([
    ["/c/club/events", "/events"],
    ["/c/club/my-event", "/my-event"],
    ["/c/club/my-event/", "/my-event"],
    ["/c/club/my-event?utm_source=ig", "/my-event?utm_source=ig"],
    ["/c/club/my-event/register?_routes=root", "/my-event/register"],
    ["/c/club/my-event/join/code123", "/my-event/join/code123"],
    ["/c/club/my-event/invite/accept?token=abc", "/my-event/invite/accept?token=abc"],
    ["/c/club/announcements/abc", "/announcements/abc"],
  ])("sends %s to the short address %s", (path, shortPath) => {
    expect(findRedirect(path)).toBe(shortPath);
  });

  it("keeps the long address for an event named like a Luhive page", () => {
    for (const path of ["/c/club/login", "/c/club/app", "/c/club/dashboard/register"]) {
      expect(findRedirect(path)).toBeNull();
    }
  });

  it("does not take files or unknown deep paths for events", () => {
    for (const path of ["/humans.txt", "/my-event/other", "/events/abc", "/announcements"]) {
      expect(findRedirect(path)).toBe(`${LUHIVE_ORIGIN}${path}`);
    }
  });

  it("keeps the query string", () => {
    expect(findRedirect("/c/club?utm_source=ig")).toBe("/?utm_source=ig");
    expect(findRedirect("/dashboard/club?tab=a&b=1")).toBe(
      `${LUHIVE_ORIGIN}/dashboard/club?tab=a&b=1`,
    );
  });

  it("drops the parameter React Router adds to data requests", () => {
    expect(findRedirect("/dashboard/club?_routes=root&tab=a")).toBe(
      `${LUHIVE_ORIGIN}/dashboard/club?tab=a`,
    );
    expect(findRedirect("/hub?_routes=root")).toBe("/");
  });

  it("treats HEAD like GET", () => {
    expect(findRedirect("/c/club", { method: "HEAD" })).toBe("/");
  });

  it.each(["POST", "PUT", "PATCH", "DELETE"])("lets %s through on every path", (method) => {
    for (const path of ["/", "/c/club", "/dashboard/club", "/c/other", "/login"]) {
      expect(findRedirect(path, { method })).toBeNull();
      expect(findRedirect(path, { method, status: "off" })).toBeNull();
    }
  });

  it("serves a draft like a live site", () => {
    expect(findRedirect("/", { status: "draft" })).toBeNull();
    expect(findRedirect("/c/club", { status: "draft" })).toBe("/");
  });

  it.each(["/", "/c/club/my-event", "/login", "/dashboard/club"])(
    "sends %s to the community page on luhive.com when the site is off",
    (path) => {
      expect(findRedirect(path, { status: "off" })).toBe(`${LUHIVE_ORIGIN}/c/club`);
    },
  );
});

describe("findClubShortPath", () => {
  it("only shortens this club's own pages", () => {
    expect(findClubShortPath("/c/club/my-event", "club")).toBe("/my-event");
    for (const path of ["/c/club", "/c/club-two/my-event", "/c/other/my-event", "/my-event", "/"]) {
      expect(findClubShortPath(path, "club")).toBeNull();
    }
  });
});

describe("LUHIVE_SEGMENTS", () => {
  type RouteEntry = { path?: string; file: string; children?: RouteEntry[] };

  /** First segments of every page except the club's own short addresses. */
  function listFirstSegments(entries: RouteEntry[]): string[] {
    return entries
      .filter((entry) => !entry.file.startsWith("routes/club/"))
      .flatMap((entry) =>
        entry.path ? [entry.path.split("/")[0]] : listFirstSegments(entry.children ?? []),
      );
  }

  it("covers every page in routes.ts, so an event cannot hide one", async () => {
    const segments = new Set(listFirstSegments((await routes) as RouteEntry[]));
    expect([...LUHIVE_SEGMENTS].sort()).toEqual([...segments].sort());
  });
});

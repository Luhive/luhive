import { RouterContextProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  findClubHostnameBySlug,
  findClubSite,
} from "~/modules/club-site/data/club-site-repo.server";
import type { ClubSite, ClubSiteStatus } from "~/modules/club-site/model/club-site.types";

vi.mock("~/modules/club-site/data/club-site-repo.server", () => ({
  findClubSite: vi.fn(),
  findClubHostnameBySlug: vi.fn(),
}));
vi.mock("~/shared/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));

const CLUB_ORIGIN = "https://club.example.com";
const LUHIVE_ORIGIN = "https://luhive.com";
const MAX_REDIRECTS = 5;

const clubSite: ClubSite = {
  communityId: "id",
  communitySlug: "club",
  communityName: "Club",
  communityOwnerId: "owner",
  logoUrl: null,
  socialLinks: { whatsapp: null, instagram: null },
  hostname: "club.example.com",
  status: "live",
  template: "club",
  content: { name: "Club" },
  defaultLanguage: "en",
  translations: {},
};

/** Follows redirects between the two addresses, as a browser does. */
async function visit(
  startUrl: string,
  status: ClubSiteStatus,
  page = () => new Response("page"),
) {
  // Fresh modules, so no answer from another status is remembered.
  vi.resetModules();
  vi.mocked(findClubHostnameBySlug).mockImplementation(async (_client, slug) =>
    slug === "club" ? clubSite.hostname : null,
  );
  vi.mocked(findClubSite).mockImplementation(async (_client, hostname) =>
    hostname === clubSite.hostname ? { ...clubSite, status } : null,
  );
  const { clubSiteMiddleware } = await import(
    "~/modules/club-site/server/club-site-middleware.server"
  );

  let url = startUrl;
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    const args = { request: new Request(url), context: new RouterContextProvider() };
    const response = (await clubSiteMiddleware(
      args as unknown as Parameters<typeof clubSiteMiddleware>[0],
      async () => page(),
    )) as Response;
    const location = response.headers.get("Location");
    if (!location) return { url, response };
    url = new URL(location, url).href;
  }
  throw new Error(`Redirect loop from ${startUrl}`);
}

beforeEach(() => vi.stubEnv("APP_URL", LUHIVE_ORIGIN));
afterEach(() => vi.unstubAllEnvs());

describe("clubSiteMiddleware", () => {
  it("opens a live club's Luhive pages on its own address", async () => {
    expect((await visit(`${LUHIVE_ORIGIN}/c/club`, "live")).url).toBe(`${CLUB_ORIGIN}/`);
    expect((await visit(`${LUHIVE_ORIGIN}/c/club/talk?a=1`, "live")).url).toBe(
      `${CLUB_ORIGIN}/talk?a=1`,
    );
  });

  it("leaves luhive.com alone while the site is a draft", async () => {
    for (const path of ["/c/club", "/c/club/events", "/c/club/talk"]) {
      const { url, response } = await visit(`${LUHIVE_ORIGIN}${path}`, "draft");
      expect(url).toBe(`${LUHIVE_ORIGIN}${path}`);
      expect(response.headers.get("X-Robots-Tag")).toBeNull();
    }
  });

  // The Umami route passes on the response of another server, whose headers are locked.
  it("hides a draft's response whose headers cannot be changed", async () => {
    const page = () => {
      const response = new Response("ok", { status: 202 });
      response.headers.set = () => {
        throw new TypeError("immutable");
      };
      return response;
    };
    const { response } = await visit(`${CLUB_ORIGIN}/api/send`, "draft", page);
    expect(response.status).toBe(202);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(await response.text()).toBe("ok");
  });

  it("keeps forms and account pages of a live club out of search results", async () => {
    const readRobotsTag = async (path: string) =>
      (await visit(`${CLUB_ORIGIN}${path}`, "live")).response.headers.get("X-Robots-Tag");
    for (const path of ["/", "/events", "/talk", "/announcements/1", "/robots.txt", "/sitemap.xml"])
      expect(await readRobotsTag(path), path).toBeNull();
    for (const path of ["/login", "/signup", "/profile", "/talk/register", "/talk/join/abc"])
      expect(await readRobotsTag(path), path).toBe("noindex");
  });

  it("serves a draft on its own address, hidden from search engines", async () => {
    for (const [path, shown] of [
      ["/", "/"],
      ["/c/club", "/"],
      ["/c/club/talk", "/talk"],
      ["/events", "/events"],
      ["/login", "/login"],
    ]) {
      const { url, response } = await visit(`${CLUB_ORIGIN}${path}`, "draft");
      expect(url).toBe(`${CLUB_ORIGIN}${shown}`);
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    }
  });

  it("sends the visitors of a site that is off to luhive.com", async () => {
    expect((await visit(`${CLUB_ORIGIN}/talk`, "off")).url).toBe(`${LUHIVE_ORIGIN}/c/club`);
  });

  it.each(["draft", "live", "off"] as const)("never loops while the site is %s", async (status) => {
    const paths = [
      "/",
      "/hub",
      "/events",
      "/talk",
      "/c/club",
      "/c/club/",
      "/c/club/events",
      "/c/club/talk/register",
      "/c/club/admin-invite/1",
      "/c/other",
      "/dashboard/club",
      "/login",
      "/en",
      "/c/club/en",
    ];
    for (const origin of [CLUB_ORIGIN, LUHIVE_ORIGIN]) {
      for (const path of paths) await expect(visit(`${origin}${path}`, status)).resolves.toBeDefined();
    }
  });

  it("remembers the language chosen on a club's address, on the same page", async () => {
    const site: ClubSite = {
      ...clubSite,
      content: { name: "Klub", language: "az", languages: ["az", "en"] },
      defaultLanguage: "az",
      translations: { en: { name: "Club", language: "en", languages: ["az", "en"] } },
    };
    vi.resetModules();
    vi.mocked(findClubSite).mockResolvedValue(site);
    const { clubSiteMiddleware } = await import(
      "~/modules/club-site/server/club-site-middleware.server"
    );
    const send = async (url: string, method = "GET", cookie = "") => {
      const args = { request: new Request(url, { method, headers: { Cookie: cookie } }), context: new RouterContextProvider() };
      return (await clubSiteMiddleware(
        args as unknown as Parameters<typeof clubSiteMiddleware>[0],
        async () => new Response("page"),
      )) as Response;
    };

    const chosen = await send(`${CLUB_ORIGIN}/talk?a=1&lang=en`);
    expect(chosen.status).toBe(302);
    expect(chosen.headers.get("Location")).toBe("/talk?a=1");
    expect(chosen.headers.get("Set-Cookie")).toContain("club_language=en; Path=/");
    expect((await send(`${CLUB_ORIGIN}/talk?lang=ru`)).status).toBe(200);
    expect((await send(`${CLUB_ORIGIN}/talk?lang=en`, "POST")).status).toBe(200);

    // Every language of the home page has its own address.
    const english = await send(`${CLUB_ORIGIN}/en`);
    expect(english.status).toBe(200);
    expect(english.headers.get("Set-Cookie")).toContain("club_language=en; Path=/");
    const azerbaijani = await send(`${CLUB_ORIGIN}/az?a=1`);
    expect(azerbaijani.headers.get("Location")).toBe("/?a=1");
    expect(azerbaijani.headers.get("Set-Cookie")).toContain("club_language=az; Path=/");

    // A visitor who chose English gets it at its address. A new one, or Google, stays on `/`.
    const returning = await send(`${CLUB_ORIGIN}/?a=1`, "GET", "club_language=en");
    expect(returning.headers.get("Location")).toBe("/en?a=1");
    expect((await send(`${CLUB_ORIGIN}/`)).status).toBe(200);
    expect((await send(`${CLUB_ORIGIN}/`, "GET", "club_language=az")).status).toBe(200);
    expect((await send(`${CLUB_ORIGIN}/en`, "GET", "club_language=az")).status).toBe(200);
  });
});

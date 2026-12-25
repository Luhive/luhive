import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  findClubHostnameBySlug,
  findClubSite,
} from "~/modules/club-site/data/club-site-repo.server";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";

vi.mock("~/modules/club-site/data/club-site-repo.server", () => ({
  findClubSite: vi.fn(),
  findClubHostnameBySlug: vi.fn(),
}));
vi.mock("~/shared/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));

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
const findClubSiteMock = vi.mocked(findClubSite);

/** A fresh module per test, so no answers are cached yet. */
async function loadLookupModule() {
  vi.resetModules();
  return import("~/modules/club-site/server/club-site-lookup.server");
}

async function loadLookup() {
  return (await loadLookupModule()).findClubSiteByHostname;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("APP_URL", "https://luhive.com");
  vi.spyOn(console, "error").mockImplementation(() => {});
  findClubSiteMock.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("findClubSiteByHostname", () => {
  it.each(["luhive.com", "LUHIVE.com", "www.luhive.com", "localhost", "10.0.0.4", "[::1]"])(
    "never reads the database for %s",
    async (hostname) => {
      const findClubSiteByHostname = await loadLookup();
      expect(await findClubSiteByHostname(hostname)).toBeNull();
      expect(findClubSiteMock).not.toHaveBeenCalled();
    },
  );

  it("remembers found and missing sites for 60 seconds", async () => {
    const findClubSiteByHostname = await loadLookup();
    findClubSiteMock.mockResolvedValueOnce(clubSite).mockResolvedValue(null);

    expect(await findClubSiteByHostname("Club.example.com")).toEqual(clubSite);
    expect(await findClubSiteByHostname("club.example.com")).toEqual(clubSite);
    expect(await findClubSiteByHostname("unknown.example.com")).toBeNull();
    expect(await findClubSiteByHostname("unknown.example.com")).toBeNull();
    expect(findClubSiteMock).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(60_001);
    expect(await findClubSiteByHostname("club.example.com")).toBeNull();
    expect(findClubSiteMock).toHaveBeenCalledTimes(3);
  });

  it("logs a failed lookup and keeps the last known answer", async () => {
    const findClubSiteByHostname = await loadLookup();
    findClubSiteMock.mockResolvedValueOnce(clubSite).mockRejectedValue(new Error("no table"));

    await findClubSiteByHostname("club.example.com");
    vi.advanceTimersByTime(60_001);
    expect(await findClubSiteByHostname("club.example.com")).toEqual(clubSite);
    expect(await findClubSiteByHostname("other.example.com")).toBeNull();
    expect(console.error).toHaveBeenCalledTimes(2);
  });

  it("remembers at most 200 hostnames and drops the oldest first", async () => {
    const findClubSiteByHostname = await loadLookup();
    findClubSiteMock.mockResolvedValue(null);
    for (let index = 0; index <= 200; index++) {
      await findClubSiteByHostname(`host-${index}.example.com`);
    }

    findClubSiteMock.mockClear();
    await findClubSiteByHostname("host-200.example.com");
    expect(findClubSiteMock).not.toHaveBeenCalled();
    await findClubSiteByHostname("host-0.example.com");
    expect(findClubSiteMock).toHaveBeenCalledOnce();
  });
});

describe("findActiveClubSiteBySlug", () => {
  const findHostnameMock = vi.mocked(findClubHostnameBySlug);

  beforeEach(() => {
    findHostnameMock.mockReset().mockResolvedValue(clubSite.hostname);
  });

  it("finds a live site", async () => {
    const { findActiveClubSiteBySlug } = await loadLookupModule();
    findClubSiteMock.mockResolvedValue(clubSite);
    expect(await findActiveClubSiteBySlug("club")).toEqual(clubSite);
  });

  it.each(["draft", "off"] as const)("keeps visitors on luhive.com while the site is %s", async (status) => {
    const { findActiveClubSiteBySlug, findClubSiteByHostname } = await loadLookupModule();
    findClubSiteMock.mockResolvedValue({ ...clubSite, status });
    expect(await findActiveClubSiteBySlug("club")).toBeNull();
    // The address itself still works.
    expect(await findClubSiteByHostname(clubSite.hostname)).toMatchObject({ status });
  });

  it("finds nothing for a community without a site", async () => {
    const { findActiveClubSiteBySlug } = await loadLookupModule();
    findHostnameMock.mockResolvedValue(null);
    expect(await findActiveClubSiteBySlug("other")).toBeNull();
    expect(findClubSiteMock).not.toHaveBeenCalled();
  });
});

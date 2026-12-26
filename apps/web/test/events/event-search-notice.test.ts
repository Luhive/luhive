import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { announceEventToSearch } from "~/modules/events/server/event-search-notice.server";

const rows = vi.hoisted(() => ({ current: {} as Record<string, object | null> }));

vi.mock("~/shared/lib/supabase/server", () => ({
  createClient: vi.fn(),
  createServiceRoleClient: () => ({
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: () => query,
        maybeSingle: async () => ({ data: rows.current[table] ?? null, error: null }),
      };
      return query;
    },
  }),
}));

const fetchMock = vi.fn<typeof fetch>();
const published = { id: "id", slug: "talk", status: "published", community_id: "1" };

/** Every call is another event, so none is in another test's quiet period. */
let eventCount = 0;

async function announce(tables: Record<string, object | null>) {
  rows.current = tables;
  await announceEventToSearch(`event-${eventCount++}`);
  return fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
}

beforeEach(() => {
  vi.stubEnv("APP_URL", "https://luhive.com");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 202 }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("announceEventToSearch", () => {
  const community = { slug: "club", is_show: true };

  it("sends the event's address on luhive.com", async () => {
    expect(await announce({ events: published, communities: community })).toMatchObject([
      { host: "luhive.com", urlList: ["https://luhive.com/c/club/talk"] },
    ]);
  });

  it("sends the club's own address when it has a live one", async () => {
    const club_sites = { hostname: "club.luhive.com" };
    const tables = { events: published, communities: { ...community, is_show: false }, club_sites };
    expect(await announce(tables)).toMatchObject([
      { host: "club.luhive.com", urlList: ["https://club.luhive.com/talk"] },
    ]);
  });

  it("keeps drafts and hidden communities to itself", async () => {
    const draft = { ...published, status: "draft" };
    expect(await announce({ events: draft, communities: community })).toEqual([]);
    const hidden = { ...community, is_show: false };
    expect(await announce({ events: published, communities: hidden })).toEqual([]);
  });

  it("sends nothing outside the real site", async () => {
    vi.stubEnv("APP_URL", "http://localhost:5173");
    expect(await announce({ events: published, communities: community })).toEqual([]);
  });

  it("sends an event that is saved often once at first and once at the end", async () => {
    vi.useFakeTimers();
    rows.current = { events: published, communities: community };
    await announceEventToSearch("busy");
    await announceEventToSearch("busy");
    await announceEventToSearch("busy");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it("does not throw when IndexNow fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error("offline"));
    await expect(announce({ events: published, communities: community })).resolves.toHaveLength(1);
  });
});

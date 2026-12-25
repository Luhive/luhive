import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import {
  countEventVisits,
  countPastEvents,
  listPastCoHostedEvents,
  listPastOwnEvents,
} from "~/modules/club-site/data/club-events-repo.server";
import {
  findClubHostname,
  findClubSite,
} from "~/modules/club-site/data/club-site-repo.server";
import type { Database } from "~/shared/models/database.types";

type Call = [method: string, ...args: unknown[]];

/** Answers every query on a table with the same rows and remembers how it was asked. */
function createFakeClient(
  dataByTable: Record<string, unknown>,
  countByTable: Record<string, number> = {},
) {
  const calls: Call[] = [];
  const from = (table: string) => {
    const query: unknown = new Proxy(
      {},
      {
        get: (_target, method: string) => {
          if (method === "then") {
            const answer = Promise.resolve({
              data: dataByTable[table] ?? null,
              count: countByTable[table] ?? null,
              error: null,
            });
            return answer.then.bind(answer);
          }
          return (...args: unknown[]) => {
            calls.push([method, ...args]);
            return query;
          };
        },
      },
    );
    return query;
  };
  return { client: { from } as unknown as SupabaseClient<Database>, calls };
}

const community = {
  slug: "club",
  name: "Community",
  tagline: null,
  description: null,
  logo_url: null,
  social_links: null,
  created_by: "owner",
};

describe("findClubSite", () => {
  it.each([
    ["deck", "deck"],
    ["club", "club"],
    ["something-new", "club"],
  ])("shows the template %s as %s", async (stored, expected) => {
    const { client } = createFakeClient({
      club_sites: {
        community_id: "id",
        hostname: "club.example.com",
        status: "live",
        template: stored,
        content: {},
      },
      communities: community,
    });
    expect((await findClubSite(client, "club.example.com"))?.template).toBe(expected);
  });
});

describe("findClubHostname", () => {
  it("gives the dashboard only a live address", async () => {
    const { client, calls } = createFakeClient({ club_sites: { hostname: "club.example.com" } });
    expect(await findClubHostname(client, "id")).toBe("club.example.com");
    expect(calls).toContainEqual(["eq", "status", "live"]);
  });
});

describe("past events", () => {
  const now = new Date("2026-12-19T10:00:00Z");
  const finishedFilter =
    "end_time.lt.2026-12-19T10:00:00.000Z,and(end_time.is.null,start_time.lt.2026-12-19T10:00:00.000Z)";
  const row = {
    id: "id",
    slug: "talk",
    title: " Talk ",
    cover_url: null,
    start_time: "2026-03-03T06:00:00Z",
    end_time: null,
    timezone: "Asia/Baku",
  };
  const event = {
    id: "id",
    slug: "talk",
    title: "Talk",
    coverUrl: null,
    startTime: "2026-03-03T06:00:00Z",
    endTime: null,
    timezone: "Asia/Baku",
  };

  it("lists the community's own finished events, newest first", async () => {
    const { client, calls } = createFakeClient({ events: [row] });
    expect(await listPastOwnEvents(client, "community", now, 24)).toEqual([event]);
    expect(calls).toEqual(
      expect.arrayContaining([
        ["eq", "community_id", "community"],
        ["eq", "status", "published"],
        ["or", finishedFilter],
        ["order", "start_time", { ascending: false }],
        ["limit", 24],
      ]),
    );
  });

  it("lists finished events the community accepted to co-host", async () => {
    const { client, calls } = createFakeClient({ event_collaborations: [{ event: row }] });
    expect(await listPastCoHostedEvents(client, "community", now, 24)).toEqual([event]);
    expect(calls).toEqual(
      expect.arrayContaining([
        ["eq", "status", "accepted"],
        ["eq", "event.status", "published"],
        ["or", finishedFilter, { referencedTable: "event" }],
      ]),
    );
  });

  it("counts own and co-hosted finished events together", async () => {
    const { client, calls } = createFakeClient({}, { events: 3, event_collaborations: 2 });
    expect(await countPastEvents(client, "community", now)).toBe(5);
    expect(calls).toEqual(
      expect.arrayContaining([
        ["eq", "status", "published"],
        ["or", finishedFilter],
        ["eq", "status", "accepted"],
        ["or", finishedFilter, { referencedTable: "event" }],
      ]),
    );
  });

  it("counts visits only to the community's own events", async () => {
    const { client, calls } = createFakeClient({}, { event_visits: 900 });
    expect(await countEventVisits(client, "community")).toBe(900);
    expect(calls).toContainEqual(["eq", "event.community_id", "community"]);
  });
});

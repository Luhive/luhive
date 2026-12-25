import { beforeEach, describe, expect, it, vi } from "vitest";
import * as Certificates from "~/modules/certificates/data/certificates-repo.server";
import * as eventsRepo from "~/modules/club-site/data/club-events-repo.server";
import { loadClubCounts } from "~/modules/club-site/server/club-counts.server";

vi.mock("~/modules/certificates/data/certificates-repo.server");
vi.mock("~/modules/club-site/data/club-events-repo.server");
vi.mock("~/shared/lib/supabase/server", () => ({ createServiceRoleClient: () => ({}) }));

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(eventsRepo.countPastEvents).mockResolvedValue(4);
  vi.mocked(eventsRepo.countEventVisits).mockResolvedValue(900);
  vi.mocked(Certificates.countIssued).mockResolvedValue(50);
  vi.mocked(Certificates.countViews).mockResolvedValue(20);
});

describe("loadClubCounts", () => {
  const now = new Date("2026-04-14T10:00:00Z");

  it("counts everything for one community", async () => {
    expect(await loadClubCounts("community", now)).toEqual({
      eventCount: 4,
      eventViewCount: 900,
      certificateCount: 50,
      certificateViewCount: 20,
    });
    expect(Certificates.countViews).toHaveBeenCalledWith("community");
  });

  it("keeps the other numbers when one cannot be read", async () => {
    vi.mocked(Certificates.countViews).mockRejectedValue(new Error("down"));
    expect(await loadClubCounts("community", now)).toMatchObject({
      eventCount: 4,
      certificateViewCount: null,
    });
  });
});

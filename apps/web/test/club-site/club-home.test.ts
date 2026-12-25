import { beforeEach, describe, expect, it, vi } from "vitest";
import * as eventsRepo from "~/modules/club-site/data/club-events-repo.server";
import * as membersRepo from "~/modules/club-site/data/club-members-repo.server";
import * as photosRepo from "~/modules/club-site/data/club-photos-repo.server";
import type { ClubEvent, ClubPastEvent } from "~/modules/club-site/model/club-home.types";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { loadClubCounts } from "~/modules/club-site/server/club-counts.server";
import { loadClubHome } from "~/modules/club-site/server/club-home.server";

vi.mock("~/modules/club-site/data/club-events-repo.server");
vi.mock("~/modules/club-site/data/club-members-repo.server");
vi.mock("~/modules/club-site/data/club-photos-repo.server");
vi.mock("~/modules/club-site/server/club-counts.server");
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
const event: ClubEvent = {
  id: "event",
  slug: "event",
  title: "Event",
  coverUrl: null,
  startTime: "2999-01-01T10:00:00Z",
  endTime: null,
  timezone: "Asia/Baku",
  isOnline: false,
  locationName: null,
  capacity: 3,
  priceMinor: null,
  currency: "AZN",
};

const photo = {
  id: "photo",
  url: "https://example.com/photo.jpg",
  alt: "People talking",
  caption: null,
  takenOn: "2024-12-07",
  width: 1600,
  height: 1200,
};

const pastEvent: ClubPastEvent = {
  id: "past",
  slug: "past",
  title: "Past",
  coverUrl: null,
  startTime: "2026-03-03T06:00:00Z",
  endTime: "2026-03-04T15:00:00Z",
  timezone: "Asia/Baku",
};
const deckSite: ClubSite = {
  ...clubSite,
  template: "deck",
  content: {
    name: "Club",
    language: "az",
    deck: { stories: [{ eventSlug: "past", isFeatured: true }, { eventSlug: "not-yet", text: "Soon" }] },
  },
};

function load(userId: string | null = null, site = clubSite) {
  return loadClubHome({
    clubSite: site,
    supabase: {} as Parameters<typeof loadClubHome>[0]["supabase"],
    findAuthUser: async () => (userId ? { id: userId } : null),
  });
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(eventsRepo.listUpcomingOwnEvents).mockResolvedValue([event]);
  vi.mocked(eventsRepo.listUpcomingCoHostedEvents).mockResolvedValue([]);
  vi.mocked(eventsRepo.listPastOwnEvents).mockReset().mockResolvedValue([pastEvent]);
  vi.mocked(eventsRepo.listPastCoHostedEvents).mockReset().mockResolvedValue([]);
  vi.mocked(eventsRepo.countGoingRegistrations).mockResolvedValue(1);
  vi.mocked(membersRepo.countCommunityMembers).mockResolvedValue(5);
  vi.mocked(membersRepo.findCommunityRole).mockResolvedValue(null);
  vi.mocked(membersRepo.findProfile).mockResolvedValue({ name: "Name", avatarUrl: null });
  vi.mocked(photosRepo.listClubPhotos).mockResolvedValue([photo]);
});

describe("loadClubHome", () => {
  it("shows real counts to a visitor", async () => {
    const home = await load();
    expect(home).toMatchObject({ memberCount: 5, viewer: null });
    expect(home.events[0]?.seatsLeft).toBe(2);
  });

  it("labels each photo with the day it was taken", async () => {
    const [first] = (await load()).photos;
    expect(first).toMatchObject({ id: "photo", dateLabel: "Sat, 7 Dec" });
    expect(first).not.toHaveProperty("takenOn");
  });

  it("shows no photos, and still the rest, when the photos cannot be read", async () => {
    vi.mocked(photosRepo.listClubPhotos).mockRejectedValue(new Error("no such table"));
    const home = await load();
    expect(home).toMatchObject({ photos: [], memberCount: 5 });
    expect(home.events).toHaveLength(1);
  });

  it("never shows a negative number of seats", async () => {
    vi.mocked(eventsRepo.countGoingRegistrations).mockResolvedValue(9);
    expect((await load()).events[0]?.seatsLeft).toBe(0);
  });

  it("shows no events, and still the rest, when the events cannot be read", async () => {
    vi.mocked(eventsRepo.listUpcomingOwnEvents).mockRejectedValue(new Error("down"));
    expect(await load()).toMatchObject({ events: [], nextMeetupLabel: null, memberCount: 5 });
  });

  it("leaves out counts that cannot be read", async () => {
    vi.mocked(membersRepo.countCommunityMembers).mockRejectedValue(new Error("down"));
    vi.mocked(eventsRepo.countGoingRegistrations).mockRejectedValue(new Error("down"));
    const home = await load();
    expect(home.memberCount).toBeNull();
    expect(home.events[0]?.seatsLeft).toBeNull();
  });

  it.each([
    ["person", null, false, false],
    ["person", "member", true, false],
    ["person", "admin", true, true],
    ["owner", null, false, true],
  ])("knows what %s with role %s may do", async (userId, role, isMember, isManager) => {
    vi.mocked(membersRepo.findCommunityRole).mockResolvedValue(role);
    expect((await load(userId)).viewer).toMatchObject({ isMember, isManager });
  });
});

describe("loadClubHome for the club template", () => {
  it("does not read past events", async () => {
    expect(await load()).toMatchObject({ template: "club", language: "en", deck: null });
    expect(eventsRepo.listPastOwnEvents).not.toHaveBeenCalled();
    expect(eventsRepo.listPastCoHostedEvents).not.toHaveBeenCalled();
  });
});

describe("loadClubHome for the deck template", () => {
  it("builds the deck in the club's language", async () => {
    const home = await load(null, deckSite);
    expect(home).toMatchObject({ template: "deck", language: "az" });
    expect(home.deck?.featuredStory).toMatchObject({ slug: "past", dateLabel: "3–4 mart 2026" });
    expect(home.events[0]?.dateLabel).toBe("1 yanvar, çərşənbə axşamı");
    expect(home.photos[0]?.dateLabel).toBe("7 dekabr, şənbə");
  });

  it("does not send stored texts for events that are not on the page", async () => {
    expect(JSON.stringify(await load(null, deckSite))).not.toContain("Soon");
  });

  it("adds co-hosted events, each one once", async () => {
    const coHosted = { ...pastEvent, id: "co-hosted", slug: "co-hosted" };
    vi.mocked(eventsRepo.listPastCoHostedEvents).mockResolvedValue([coHosted, pastEvent]);
    const { deck } = await load(null, deckSite);
    expect(deck?.stories.map((story) => story.slug)).toEqual(["co-hosted"]);
  });

  it("keeps the other past events when one of the two lists cannot be read", async () => {
    vi.mocked(eventsRepo.listPastCoHostedEvents).mockRejectedValue(new Error("down"));
    expect((await load(null, deckSite)).deck?.featuredStory?.slug).toBe("past");
  });

  it("shows no past events, and still the rest, when they cannot be read", async () => {
    vi.mocked(eventsRepo.listPastOwnEvents).mockRejectedValue(new Error("down"));
    const home = await load(null, deckSite);
    expect(home.deck).toMatchObject({ featuredStory: null, stories: [] });
    expect(home.deck?.hero).toHaveLength(1);
    expect(home.events).toHaveLength(1);
  });

  it("leaves out only the event with a broken time zone", async () => {
    vi.mocked(eventsRepo.listPastOwnEvents).mockResolvedValue([
      { ...pastEvent, id: "broken", slug: "broken", timezone: "Nowhere" },
      pastEvent,
    ]);
    const { deck } = await load(null, deckSite);
    expect(deck?.featuredStory?.slug).toBe(pastEvent.slug);
    expect(deck?.stories).toEqual([]);
    expect(deck?.gallery).toHaveLength(1);
  });

  it("counts for the numbers section only when the club asks for it", async () => {
    vi.mocked(loadClubCounts).mockReset().mockResolvedValue({
      eventCount: 3,
      eventViewCount: 900,
      certificateCount: null,
      certificateViewCount: null,
    });
    expect((await load(null, deckSite)).deck?.stats).toBeNull();
    expect(loadClubCounts).not.toHaveBeenCalled();

    const content = { ...deckSite.content, stats: {} };
    const { deck } = await load(null, { ...deckSite, content });
    expect(deck?.stats).toMatchObject({ memberCount: 5, eventCount: 3, eventViewCount: 900 });

    await load(null, { ...clubSite, content: { ...clubSite.content, stats: {} } });
    expect(loadClubCounts).toHaveBeenCalledOnce();
  });
});

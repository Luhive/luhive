import { describe, expect, it } from "vitest";
import {
  clubEventDetailMeta,
  clubEventRegisterMeta,
} from "~/modules/club-site/model/club-event-meta";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";

const data = {
  event: { id: "id", slug: "my-event", title: "My event", start_time: "2026-01-01T10:00:00Z" },
  community: { slug: "club", name: "Club" },
  origin: "https://club.example.com",
} as unknown as EventDetailLoaderData;

describe("clubEventDetailMeta", () => {
  it("uses the short address as the page's own address", () => {
    const tags = clubEventDetailMeta({ data });
    expect(tags).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://club.example.com/my-event",
    });
    expect(tags).toContainEqual({
      property: "og:url",
      content: "https://club.example.com/my-event",
    });
    expect(JSON.stringify(tags)).not.toContain("/c/club");
  });

  it("has a title when the event is missing", () => {
    expect(clubEventDetailMeta({})).toContainEqual({ title: "Event Not Found" });
  });
});

describe("clubEventRegisterMeta", () => {
  it("finds the event on a club address", () => {
    const matches = [undefined, { id: "routes/club/event-detail", data }];
    expect(clubEventRegisterMeta({ matches })).toContainEqual({
      title: "Register - My event - Club",
    });
  });
});

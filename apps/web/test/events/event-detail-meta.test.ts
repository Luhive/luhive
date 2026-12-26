import { describe, expect, it } from "vitest";
import { meta } from "~/modules/events/model/event-detail-meta";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";

const event = {
  id: "id",
  slug: "talk",
  title: "Talk",
  description: "First line.\n\nSecond line.",
  start_time: "2026-01-01T20:00:00Z",
  end_time: "2026-01-01T22:00:00Z",
  timezone: "Asia/Baku",
  event_type: "in-person",
  location_name: "Library",
  location_address: "1 Main Street",
  online_meeting_link: "https://meet.example/secret",
  price_minor: 2000,
  currency: "AZN",
};

function readTags(changes: { event?: object; isPastEvent?: boolean; communitySlug?: string } = {}) {
  const tags = meta({
    data: {
      event: { ...event, ...changes.event },
      community: { slug: changes.communitySlug ?? "host", name: "Host" },
      hostingCommunities: [
        { name: "Host", slug: "host", role: "host" },
        { name: "Partner", slug: "partner", role: "co-host" },
      ],
      isPastEvent: changes.isPastEvent ?? false,
      origin: "http://localhost:5173",
    } as unknown as EventDetailLoaderData,
  });
  const structuredTag = tags.find((tag) => "script:ld+json" in tag) as {
    "script:ld+json": { "@graph": Record<string, unknown>[] };
  };
  return { tags, node: structuredTag["script:ld+json"]["@graph"][0] };
}

describe("event page tags on luhive.com", () => {
  it("describes the event with the local time and both organizers", () => {
    const { tags, node } = readTags();
    expect(node).toMatchObject({
      "@type": "Event",
      url: "https://luhive.com/c/host/talk",
      startDate: "2026-01-02T00:00:00+04:00",
      endDate: "2026-01-02T02:00:00+04:00",
      location: [{ "@type": "Place", name: "Library", address: "1 Main Street" }],
      organizer: [
        { name: "Host", url: "https://luhive.com/c/host" },
        { name: "Partner", url: "https://luhive.com/c/partner" },
      ],
      offers: { price: 20, priceCurrency: "AZN" },
    });
    expect(tags).toContainEqual({ name: "description", content: "First line. Second line." });
    expect(JSON.stringify(tags)).not.toContain("meet.example");
  });

  it("lists a co-hosted event at its host's page", () => {
    expect(readTags({ communitySlug: "partner" }).tags).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://luhive.com/c/host/talk",
    });
  });

  it("does not call an event free when no price is known", () => {
    const { node } = readTags({ event: { price_minor: null } });
    expect(node).not.toHaveProperty("offers");
    expect(node).not.toHaveProperty("isAccessibleForFree");
  });

  it("offers nothing for a finished event", () => {
    expect(readTags({ isPastEvent: true }).node).not.toHaveProperty("offers");
  });
});

import { describe, expect, it } from "vitest";
import {
  clubEventDetailMeta,
  clubEventRegisterMeta,
} from "~/modules/club-site/model/club-event-meta";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";

const data = {
  event: {
    id: "id",
    slug: "my-event",
    title: " My event",
    start_time: "2026-01-01T10:00:00Z",
    timezone: "Asia/Baku",
    event_type: "hybrid",
    location_name: "Library",
    location_address: "1 Main Street",
    online_meeting_link: "https://meet.example/secret",
    price_minor: 2000,
    currency: "AZN",
  },
  community: { slug: "club", name: "Club" },
  hostingCommunities: [
    { name: "Club", slug: "club" },
    { name: "Partner", slug: "partner" },
  ],
  isPastEvent: false,
  // Behind the proxy the server sees http.
  origin: "http://club.example.com",
} as unknown as EventDetailLoaderData;

const matches = [
  {
    id: "root",
    loaderData: {
      clubBrand: { hostname: "club.example.com", communitySlug: "club", displayName: "The Club" },
    },
  },
];

describe("clubEventDetailMeta", () => {
  it("uses the short address as the page's own address", () => {
    const tags = clubEventDetailMeta({ data, matches });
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
    expect(JSON.stringify(tags)).not.toContain("http://");
  });

  it("names the club and keeps the share picture on its address", () => {
    const tags = clubEventDetailMeta({ data, matches });
    expect(tags).toContainEqual({ property: "og:site_name", content: "The Club" });
    expect(tags).toContainEqual({
      property: "og:image",
      content: "https://club.example.com/api/og/event/club/my-event",
    });
  });

  it("describes the event for machines, without the meeting link", () => {
    const tags = clubEventDetailMeta({ data, matches });
    expect(tags.at(-1)).toMatchObject({
      "script:ld+json": {
        "@graph": [
          {
            "@type": "Event",
            name: "My event",
            startDate: "2026-01-01T14:00:00+04:00",
            location: [
              { "@type": "Place", name: "Library", address: "1 Main Street" },
              { "@type": "VirtualLocation" },
            ],
            organizer: [{ name: "Club", url: "https://club.example.com/" }, { name: "Partner" }],
            offers: { price: 20, priceCurrency: "AZN" },
          },
        ],
      },
    });
    expect(JSON.stringify(tags)).not.toContain("meet.example");
  });

  it("offers nothing for a finished event", () => {
    const tags = clubEventDetailMeta({ data: { ...data, isPastEvent: true }, matches });
    expect(JSON.stringify(tags)).not.toContain("offers");
  });

  it("has a title when the event is missing", () => {
    expect(clubEventDetailMeta({ matches })).toContainEqual({ title: "Event Not Found" });
  });
});

describe("clubEventRegisterMeta", () => {
  it("finds the event on a club address", () => {
    const routeMatches = [undefined, { id: "routes/club/event-detail", data }];
    expect(clubEventRegisterMeta({ matches: routeMatches })).toContainEqual({
      title: "Register -  My event - Club",
    });
  });
});

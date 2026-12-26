import { describe, expect, it } from "vitest";
import {
  communityEventsMeta,
  communityHomeMeta,
} from "~/modules/community/model/community-home-meta";
import { describeCommunity } from "~/modules/community/model/community-seo";

const community = {
  slug: "club",
  name: "Club",
  tagline: "Learn together",
  description: "A club for\nlearners.",
  logo_url: "https://img.example/logo.png",
  cover_url: null,
  social_links: {
    website: "https://club.example",
    instagram: "club",
    whatsapp: "https://chat.whatsapp.com/secret",
  },
};
const matches = [undefined, { id: "routes/web/community-layout", loaderData: { community } }];
const data = { memberCount: 2, eventCount: 1 };

describe("describeCommunity", () => {
  it("prefers the community's own words", () => {
    expect(describeCommunity(community, data)).toBe("A club for\nlearners.");
  });

  it("falls back to what Luhive knows", () => {
    const silent = { name: "Club", description: " " };
    expect(describeCommunity(silent, data)).toBe(
      "Club is a community on Luhive with 2 members and 1 event.",
    );
    expect(describeCommunity(silent, { memberCount: 0, eventCount: 0 })).toBe(
      "Club is a community on Luhive.",
    );
  });
});

describe("communityHomeMeta", () => {
  it("has a canonical address and says who the community is", () => {
    const tags = communityHomeMeta({ data, matches });
    expect(tags).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://luhive.com/c/club",
    });
    expect(tags).toContainEqual({ name: "description", content: "A club for learners." });
    expect(tags.at(-1)).toMatchObject({
      "script:ld+json": {
        "@graph": [
          {
            "@type": "Organization",
            name: "Club",
            slogan: "Learn together",
            logo: "https://img.example/logo.png",
            sameAs: ["https://club.example"],
          },
        ],
      },
    });
    expect(JSON.stringify(tags)).not.toContain("whatsapp");
  });

  it("has a title when the community is missing", () => {
    expect(communityHomeMeta({ matches: [] })).toContainEqual({ title: "Community Page - Luhive" });
  });
});

describe("communityEventsMeta", () => {
  it("has its own canonical address", () => {
    expect(communityEventsMeta({ matches })).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://luhive.com/c/club/events",
    });
  });
});

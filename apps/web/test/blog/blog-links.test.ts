import { expect, it } from "vitest";
import sampleRecap from "~/modules/blog/content/sample-recap";
import { findEventRecapLink, listCommunityRecapLinks } from "~/modules/blog/server/blog-links.server";

const { community, eventSlug = null } = sampleRecap;

it("links a recap from its community and its event", () => {
  const slugs = listCommunityRecapLinks(community.slug).map(({ slug }) => slug);
  expect(slugs).toContain("sample-recap");
  expect(findEventRecapLink(community.slug, eventSlug)?.slug).toBe("sample-recap");
});

it("links nothing from another community, or from an event without an address", () => {
  expect(listCommunityRecapLinks("another-club")).toEqual([]);
  expect(findEventRecapLink("another-club", eventSlug)).toBeNull();
  expect(findEventRecapLink(community.slug, null)).toBeNull();
});

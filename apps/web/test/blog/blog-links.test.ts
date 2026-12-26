import { expect, it } from "vitest";
import { definePost } from "~/modules/blog/model/blog-schema";
import { findEventRecapLink, listCommunityRecapLinks } from "~/modules/blog/server/blog-links.server";
import sampleRecap from "~/modules/blog/content/sample-recap";

const { community, eventSlug } = sampleRecap as Extract<
  ReturnType<typeof definePost>,
  { category: "recap" }
>;

it("links a recap from its community and its event", () => {
  const slugs = listCommunityRecapLinks(community.slug).map(({ slug }) => slug);
  expect(slugs).toContain("sample-recap");
  expect(findEventRecapLink(community.slug, eventSlug ?? null)?.slug).toBe("sample-recap");
});

it("links nothing from another community, or from an event without an address", () => {
  expect(listCommunityRecapLinks("another-club")).toEqual([]);
  expect(findEventRecapLink("another-club", eventSlug ?? null)).toBeNull();
  expect(findEventRecapLink(community.slug, null)).toBeNull();
});

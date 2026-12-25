import { expect, it } from "vitest";
import { clubAnnouncementMeta } from "~/modules/club-site/model/club-announcement-meta";
import type { AnnouncementDetailLoaderData } from "~/modules/announcements/server/announcement-detail-loader.server";

const data: AnnouncementDetailLoaderData = {
  announcement: {
    id: "1",
    title: "News",
    description: "Read https://luhive.com/hub",
    created_at: "2026-01-01T10:00:00Z",
    updated_at: "2026-01-01T10:00:00Z",
    published: true,
    images: [],
  },
  community: { id: "id", name: "Club", slug: "club" },
};
const clubBrand = { hostname: "club.example.com", communitySlug: "club", displayName: "Club" };

it("puts an announcement on the club's address, also in its structured data", () => {
  const tags = clubAnnouncementMeta({ data, matches: [{ id: "root", loaderData: { clubBrand } }] });
  const url = "https://club.example.com/announcements/1";
  expect(tags).toContainEqual({ tagName: "link", rel: "canonical", href: url });
  expect(tags).toContainEqual({ property: "og:site_name", content: "Club" });
  expect(tags.at(-1)).toMatchObject({
    "script:ld+json": {
      "@id": `${url}#article`,
      author: { url: "https://club.example.com/" },
      publisher: { url: "https://luhive.com" },
    },
  });
  expect(JSON.stringify(tags)).not.toContain("/c/club");
});

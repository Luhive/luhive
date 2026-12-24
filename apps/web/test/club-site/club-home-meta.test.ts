import { describe, expect, it } from "vitest";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import { buildClubHomeMeta } from "~/modules/club-site/model/club-home-meta";

const site = {
  hostname: "club.example.com",
  communityName: "Community",
  logoUrl: "https://example.com/logo.png",
  content: { name: "Club" },
};

describe("buildClubHomeMeta", () => {
  it("points search engines and previews at the club's own address", () => {
    const meta = buildClubHomeMeta(site);
    expect(meta).toContainEqual({ title: "Club · Community" });
    expect(meta).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: "https://club.example.com/",
    });
    expect(meta).toContainEqual({ property: "og:image", content: "https://example.com/logo.png" });
  });

  it("starts with the club's short name when it has one", () => {
    const content = { name: "Big\nheadline", shortName: "Club" };
    expect(buildClubHomeMeta({ ...site, content })).toContainEqual({ title: "Club · Big headline" });
    expect(buildClubHomeMeta({ ...site, content: { name: "Club", shortName: "Club" } })).toContainEqual(
      { title: "Club" },
    );
  });

  it("writes its own description only for an English club", () => {
    const describe = (content: ClubContent) =>
      buildClubHomeMeta({ ...site, content }).find(
        (tag) => "name" in tag && tag.name === "description",
      );
    expect(describe({ name: "Club" })).toMatchObject({ content: "Events and membership at Club." });
    expect(describe({ name: "Klub", language: "az" })).toMatchObject({ content: "Klub" });
    expect(describe({ name: "Klub", language: "az", tagline: "Salam" })).toMatchObject({
      content: "Salam",
    });
  });

  it("has no image without a hero image or logo", () => {
    const meta = buildClubHomeMeta({ ...site, logoUrl: null });
    expect(JSON.stringify(meta)).not.toContain("og:image");
  });
});

import { describe, expect, it } from "vitest";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import { buildClubHomeMeta } from "~/modules/club-site/model/club-home-meta";

const site = {
  hostname: "club.example.com",
  communityName: "Community",
  logoUrl: "https://example.com/logo.png",
  content: { name: "Club" } as ClubContent,
  defaultLanguage: "en" as const,
  socialLinks: { whatsapp: null, instagram: "https://www.instagram.com/club/" },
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

  it("prefers the texts written for search engines", () => {
    const content = { name: "Headline", tagline: "Tagline", seo: { title: "T", description: "D" } };
    const meta = buildClubHomeMeta({ ...site, content });
    expect(meta).toContainEqual({ title: "T" });
    expect(meta).toContainEqual({ name: "description", content: "D" });
  });

  it("gives every language its own address and links them to each other", () => {
    const content: ClubContent = { name: "Club", language: "en", languages: ["az", "en"] };
    const meta = buildClubHomeMeta({ ...site, content, defaultLanguage: "az" });
    const links = meta.filter((tag) => "rel" in tag);
    expect(links).toEqual([
      { tagName: "link", rel: "canonical", href: "https://club.example.com/?lang=en" },
      { tagName: "link", rel: "alternate", hrefLang: "az", href: "https://club.example.com/" },
      { tagName: "link", rel: "alternate", hrefLang: "en", href: "https://club.example.com/?lang=en" },
      { tagName: "link", rel: "alternate", hrefLang: "x-default", href: "https://club.example.com/" },
    ]);
  });

  it("says who the club is, without its WhatsApp group", () => {
    const content = { name: "Big headline", shortName: "Club", seo: { alternateNames: ["CLB"] } };
    const socialLinks = { ...site.socialLinks, whatsapp: "https://chat.whatsapp.com/secret" };
    const meta = buildClubHomeMeta({ ...site, content, socialLinks });
    const tag = meta.find((candidate) => "script:ld+json" in candidate);
    expect(tag).toMatchObject({
      "script:ld+json": {
        "@graph": [
          { "@type": "WebSite", name: "Club", alternateName: ["Community", "CLB", "club.example.com"] },
          { "@type": "Organization", name: "Club", sameAs: ["https://www.instagram.com/club/"] },
          { "@type": "WebPage" },
        ],
      },
    });
    expect(JSON.stringify(meta)).not.toContain("whatsapp");
  });
});

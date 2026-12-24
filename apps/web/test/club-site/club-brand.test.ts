import { describe, expect, it } from "vitest";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { toClubBrand } from "~/modules/club-site/server/club-brand.server";

const clubSite: ClubSite = {
  communityId: "id",
  communitySlug: "club",
  communityName: "A Community With A Long Name",
  communityOwnerId: "owner",
  logoUrl: null,
  socialLinks: { whatsapp: null, instagram: null },
  hostname: "club.example.com",
  status: "live",
  template: "club",
  content: { name: "Big headline" },
};

describe("toClubBrand", () => {
  it("uses the community's name and English when the club says nothing else", () => {
    const brand = toClubBrand(clubSite);
    expect(brand).toMatchObject({
      displayName: "A Community With A Long Name",
      language: "en",
      address: null,
    });
    expect(brand.fontsUrl).toContain("Geologica");
  });

  it("uses the club's short name, language, address and template", () => {
    const brand = toClubBrand({
      ...clubSite,
      template: "deck",
      content: { name: "Headline", shortName: "Club", language: "az", address: "Main street 1" },
    });
    expect(brand).toMatchObject({
      communityName: "A Community With A Long Name",
      displayName: "Club",
      language: "az",
      address: "Main street 1",
    });
    expect(brand.fontsUrl).toContain("Albert+Sans");
    expect(brand.themeCss).toContain("--club-primary:#1D5FC4;");
  });

  it("keeps the WhatsApp group off the site only when the club asks for it", () => {
    const socialLinks = {
      whatsapp: "https://chat.whatsapp.com/abc",
      instagram: "https://www.instagram.com/club/",
    };
    expect(toClubBrand({ ...clubSite, socialLinks }).socialLinks).toEqual(socialLinks);
    expect(
      toClubBrand({ ...clubSite, socialLinks, content: { name: "Club", isWhatsappHidden: true } })
        .socialLinks,
    ).toEqual({ ...socialLinks, whatsapp: null });
  });
});

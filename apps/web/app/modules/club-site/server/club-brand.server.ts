import type { ClubBrand, ClubSite } from "~/modules/club-site/model/club-site.types";
import {
  buildClubThemeCss,
  CLUB_FONTS_URL,
  resolveClubTheme,
} from "~/modules/club-site/model/club-theme";

export function toClubBrand(clubSite: ClubSite): ClubBrand {
  return {
    communitySlug: clubSite.communitySlug,
    communityName: clubSite.communityName,
    logoUrl: clubSite.logoUrl,
    socialLinks: clubSite.socialLinks,
    fontsUrl: CLUB_FONTS_URL,
    themeCss: buildClubThemeCss(resolveClubTheme(clubSite.content.theme)),
  };
}

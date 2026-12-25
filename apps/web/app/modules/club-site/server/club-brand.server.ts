import { FALLBACK_LANGUAGE } from "~/modules/club-site/model/club-content";
import type { ClubBrand, ClubSite } from "~/modules/club-site/model/club-site.types";
import {
  buildClubThemeCss,
  CLUB_FONTS_URLS,
  resolveClubTheme,
} from "~/modules/club-site/model/club-theme";

export function toClubBrand(clubSite: ClubSite): ClubBrand {
  const { content, template } = clubSite;
  return {
    hostname: clubSite.hostname,
    communitySlug: clubSite.communitySlug,
    communityName: clubSite.communityName,
    displayName: content.shortName ?? clubSite.communityName,
    language: content.language ?? FALLBACK_LANGUAGE,
    languages: content.languages ?? [],
    logoUrl: clubSite.logoUrl,
    socialLinks: {
      ...clubSite.socialLinks,
      whatsapp: content.isWhatsappHidden ? null : clubSite.socialLinks.whatsapp,
    },
    fontsUrl: CLUB_FONTS_URLS[template],
    themeCss: buildClubThemeCss(resolveClubTheme(content.theme, template), template),
  };
}

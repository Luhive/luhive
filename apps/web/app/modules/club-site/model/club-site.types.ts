import type { ClubContent, ClubSocialLinks } from "~/modules/club-site/model/club-content";

/**
 * draft: served, hidden from search engines. live: served.
 * off: visitors go to the community page on luhive.com.
 */
export type ClubSiteStatus = "draft" | "live" | "off";

/** A community served from its own address instead of luhive.com. */
export type ClubSite = {
  communityId: string;
  communitySlug: string;
  communityName: string;
  communityOwnerId: string;
  logoUrl: string | null;
  socialLinks: ClubSocialLinks;
  hostname: string;
  status: ClubSiteStatus;
  content: ClubContent;
};

/** Enough to link to a club's own address. */
export type ClubAddress = Pick<ClubSite, "communitySlug" | "hostname">;

/** What every page on a club address needs to look like the club. Sent to the browser. */
export type ClubBrand = {
  communitySlug: string;
  communityName: string;
  logoUrl: string | null;
  socialLinks: ClubSocialLinks;
  /** Fonts and colours, built on the server from checked values. */
  fontsUrl: string;
  themeCss: string;
};

import type {
  ClubContent,
  ClubLanguage,
  ClubSocialLinks,
} from "~/modules/club-site/model/club-content";

/**
 * draft: served, hidden from search engines, and luhive.com does not send anyone there yet.
 * live: served, and the community's pages on luhive.com open here.
 * off: visitors go to the community page on luhive.com.
 */
export type ClubSiteStatus = "draft" | "live" | "off";

/** The look of the page at `/`. `club_sites.template`, where an unknown value means `club`. */
export type ClubTemplate = "club" | "deck";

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
  template: ClubTemplate;
  /** In the visitor's language once the request has passed `clubSiteMiddleware`. */
  content: ClubContent;
  /** The language of a new visitor, whatever `content` is in now. */
  defaultLanguage: ClubLanguage;
  /** The other languages a visitor can choose. */
  translations: Partial<Record<ClubLanguage, ClubContent>>;
};

/** Enough to link to a club's own address. */
export type ClubAddress = Pick<ClubSite, "communitySlug" | "hostname">;

/** What every page on a club address needs to look like the club. Sent to the browser. */
export type ClubBrand = {
  hostname: string;
  communitySlug: string;
  communityName: string;
  /** The club's short name, or the community's name when it has none. */
  displayName: string;
  language: ClubLanguage;
  /** The home page in this language: `/`, or `/ru`. */
  homePath: string;
  /** The languages to choose from. Empty when there is only one. */
  languages: ClubLanguage[];
  logoUrl: string | null;
  socialLinks: ClubSocialLinks;
  /** Fonts and colours, built on the server from checked values. */
  fontsUrl: string;
  themeCss: string;
};

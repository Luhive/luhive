/**
 * draft: served, hidden from search engines. live: served.
 * off: visitors go to the community page on luhive.com.
 */
export type ClubSiteStatus = "draft" | "live" | "off";

/** A community served from its own address instead of luhive.com. */
export type ClubSite = {
  communityId: string;
  communitySlug: string;
  hostname: string;
  status: ClubSiteStatus;
};

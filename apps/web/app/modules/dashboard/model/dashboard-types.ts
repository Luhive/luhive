import type { ClubAddress } from "~/modules/club-site/model/club-site.types";
import type { Community, Profile } from "~/shared/models/entity.types";

export type { Community, Profile };

export type DashboardCommunityData = {
  community: Community;
  user: Profile;
  userEmail: string;
  role: "owner" | "admin";
  collabRequestCount: number;
  /** Where the public pages are, or null when they are only on Luhive. */
  clubAddress: ClubAddress | null;
};

export type DashboardLoaderData = {
  slug: string;
};

export type CommunityMemberRole = "member" | "admin" | "owner";

export type Member = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  joined_at: string;
  role: CommunityMemberRole;
};

export type DashboardStatsData = {
  totalVisits: number;
  uniqueVisitors: number;
  joinedUsers: number;
};

export type NotificationSettingsLoaderData = {
  notifyRegistrations: boolean;
};

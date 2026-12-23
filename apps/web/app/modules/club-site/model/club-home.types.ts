import type { ClubContent } from "~/modules/club-site/model/club-content";

/** An event row as the club page needs it. */
export type ClubEvent = {
  id: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  startTime: string;
  endTime: string | null;
  timezone: string;
  isOnline: boolean;
  locationName: string | null;
  capacity: number | null;
};

/** Labels are made on the server, so the browser shows the same text. */
export type ClubEventCard = {
  id: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  dateLabel: string;
  timeLabel: string;
  isOnline: boolean;
  placeLabel: string | null;
  /** Null when the event has no capacity. */
  seatsLeft: number | null;
};

export type ClubViewer = {
  name: string | null;
  email: string | null;
  isMember: boolean;
  /** Owner or admin of the community. */
  isManager: boolean;
};

export type ClubHome = {
  communityId: string;
  content: ClubContent;
  dashboardUrl: string;
  /** Null when it could not be read; the page then leaves it out. */
  memberCount: number | null;
  nextMeetupLabel: string | null;
  events: ClubEventCard[];
  viewer: ClubViewer | null;
};

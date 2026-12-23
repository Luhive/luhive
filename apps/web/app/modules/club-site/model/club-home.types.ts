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
  /** Null when the event is free. */
  priceMinor: number | null;
  currency: string;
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
  /** Null when the event is free. */
  priceLabel: string | null;
  /** Null when the event has no capacity. */
  seatsLeft: number | null;
};

/** A photo from the club's meetups. */
export type ClubPhoto = {
  id: string;
  url: string;
  alt: string;
  caption: string | null;
  /** "Sat, 7 Dec". Null when the date is not known. */
  dateLabel: string | null;
  width: number;
  height: number;
};

export type ClubViewer = {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  email: string | null;
  isMember: boolean;
  /** Owner or admin of the community. */
  isManager: boolean;
};

export type ClubHome = {
  communityId: string;
  content: ClubContent;
  /** Null when it could not be read; the page then leaves it out. */
  memberCount: number | null;
  nextMeetupLabel: string | null;
  nextEvent: Pick<ClubEvent, "slug" | "coverUrl"> | null;
  events: ClubEventCard[];
  photos: ClubPhoto[];
  viewer: ClubViewer | null;
};

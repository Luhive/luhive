import type { SupabaseClient } from "@supabase/supabase-js";
import {
  countGoingRegistrations,
  listUpcomingCoHostedEvents,
  listUpcomingOwnEvents,
} from "~/modules/club-site/data/club-events-repo.server";
import {
  countCommunityMembers,
  findCommunityRole,
  findProfileName,
} from "~/modules/club-site/data/club-members-repo.server";
import { listClubPhotos } from "~/modules/club-site/data/club-photos-repo.server";
import {
  buildNextMeetupLabel,
  findNextEvent,
  formatClubEventDate,
  formatClubPhotoDate,
  getEventPlaceLabel,
  isThisWeek,
  mergeClubEvents,
} from "~/modules/club-site/model/club-events";
import type {
  ClubEvent,
  ClubEventCard,
  ClubHome,
  ClubPhoto,
  ClubViewer,
} from "~/modules/club-site/model/club-home.types";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { formatEventTimeRange } from "~/modules/hub/utils/format-event-schedule";
import { Routes } from "~/shared/lib/routing/routes";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import type { Database } from "~/shared/models/database.types";

const SHOWN_EVENT_COUNT = 4;

type Supabase = SupabaseClient<Database>;

/** One failed part leaves a gap on the page instead of an error page. */
async function orFallback<Value>(part: string, promise: Promise<Value>, fallback: Value) {
  try {
    return await promise;
  } catch (error) {
    console.error(`Failed to load ${part} for the club page:`, error);
    return fallback;
  }
}

async function findSeatsLeft(serviceClient: Supabase, event: ClubEvent) {
  if (event.capacity === null) return null;
  const takenSeats = await countGoingRegistrations(serviceClient, event.id);
  return Math.max(event.capacity - takenSeats, 0);
}

async function toEventCard(
  serviceClient: Supabase,
  event: ClubEvent,
  now: Date,
): Promise<ClubEventCard> {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    coverUrl: event.coverUrl,
    isThisWeek: isThisWeek(event.startTime, event.timezone, now),
    dateLabel: formatClubEventDate(event.startTime, event.timezone),
    timeLabel: formatEventTimeRange(event.startTime, event.endTime, event.timezone),
    isOnline: event.isOnline,
    placeLabel: getEventPlaceLabel(event),
    seatsLeft: await orFallback("seats left", findSeatsLeft(serviceClient, event), null),
  };
}

async function listClubEventCards(supabase: Supabase, communityId: string, now: Date) {
  const [ownEvents, coHostedEvents] = await Promise.all([
    listUpcomingOwnEvents(supabase, communityId, now, SHOWN_EVENT_COUNT),
    listUpcomingCoHostedEvents(supabase, communityId, now),
  ]);
  const events = mergeClubEvents([...ownEvents, ...coHostedEvents], SHOWN_EVENT_COUNT);
  const serviceClient = createServiceRoleClient();

  const nextEvent = findNextEvent(events, now);
  return {
    nextMeetupLabel: buildNextMeetupLabel(events, now),
    nextEvent: nextEvent && { slug: nextEvent.slug, coverUrl: nextEvent.coverUrl },
    events: await Promise.all(events.map((event) => toEventCard(serviceClient, event, now))),
  };
}

async function listClubPhotoCards(communityId: string): Promise<ClubPhoto[]> {
  const photos = await listClubPhotos(createServiceRoleClient(), communityId);
  return photos.map(({ takenOn, ...photo }) => ({
    ...photo,
    dateLabel: formatClubPhotoDate(takenOn),
  }));
}

async function findClubViewer(
  supabase: Supabase,
  clubSite: ClubSite,
  user: { id: string; email?: string } | null,
): Promise<ClubViewer | null> {
  if (!user) return null;
  const [role, name] = await Promise.all([
    orFallback("membership", findCommunityRole(supabase, clubSite.communityId, user.id), null),
    findProfileName(supabase, user.id),
  ]);
  return {
    name,
    email: user.email ?? null,
    isMember: role !== null,
    isManager: clubSite.communityOwnerId === user.id || role === "owner" || role === "admin",
  };
}

export async function loadClubHome({
  clubSite,
  supabase,
  findAuthUser,
  luhiveOrigin,
}: {
  clubSite: ClubSite;
  supabase: Supabase;
  findAuthUser: () => Promise<{ id: string; email?: string } | null>;
  luhiveOrigin: string;
}): Promise<ClubHome> {
  const { communityId, communitySlug, content } = clubSite;
  const [viewer, memberCount, { events, nextMeetupLabel, nextEvent }, photos] = await Promise.all([
    findAuthUser().then((user) => findClubViewer(supabase, clubSite, user)),
    orFallback("the member count", countCommunityMembers(supabase, communityId), null),
    orFallback("events", listClubEventCards(supabase, communityId, new Date()), {
      events: [],
      nextMeetupLabel: null,
      nextEvent: null,
    }),
    orFallback("photos", listClubPhotoCards(communityId), []),
  ]);

  return {
    communityId,
    content,
    dashboardUrl: Routes.absolute(luhiveOrigin, Routes.dashboard.overview(communitySlug)),
    memberCount,
    nextMeetupLabel,
    nextEvent,
    events,
    photos,
    viewer,
  };
}

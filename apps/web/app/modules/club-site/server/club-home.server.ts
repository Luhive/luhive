import type { SupabaseClient } from "@supabase/supabase-js";
import {
  countGoingRegistrations,
  listPastCoHostedEvents,
  listPastOwnEvents,
  listUpcomingCoHostedEvents,
  listUpcomingOwnEvents,
} from "~/modules/club-site/data/club-events-repo.server";
import {
  countCommunityMembers,
  findCommunityRole,
  findProfile,
} from "~/modules/club-site/data/club-members-repo.server";
import { listClubPhotos } from "~/modules/club-site/data/club-photos-repo.server";
import {
  buildNextMeetupLabel,
  findNextEvent,
  formatClubEventDate,
  formatClubEventDateRange,
  formatClubPhotoDate,
  getClubEventPriceLabel,
  getEventPlaceLabel,
  mergeClubEvents,
  mergePastEvents,
} from "~/modules/club-site/model/club-events";
import type { ClubContent, ClubLanguage } from "~/modules/club-site/model/club-content";
import type {
  ClubEvent,
  ClubEventCard,
  ClubHome,
  ClubPastEvent,
  ClubPhoto,
  ClubViewer,
} from "~/modules/club-site/model/club-home.types";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { buildDeckHome } from "~/modules/club-site/model/deck-stories";
import { loadClubCounts } from "~/modules/club-site/server/club-counts.server";
import { orFallback } from "~/modules/club-site/server/or-fallback.server";
import { formatEventTimeRange } from "~/modules/hub/utils/format-event-schedule";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import type { Database } from "~/shared/models/database.types";

const SHOWN_EVENT_COUNT = 4;
/** More than the page shows, so an older event the club features is still found. */
const PAST_EVENT_COUNT = 24;

type Supabase = SupabaseClient<Database>;

async function findSeatsLeft(serviceClient: Supabase, event: ClubEvent) {
  if (event.capacity === null) return null;
  const takenSeats = await countGoingRegistrations(serviceClient, event.id);
  return Math.max(event.capacity - takenSeats, 0);
}

async function toEventCard(
  serviceClient: Supabase,
  event: ClubEvent,
  language: ClubLanguage,
): Promise<ClubEventCard> {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    coverUrl: event.coverUrl,
    dateLabel: formatClubEventDate(event.startTime, event.timezone, language),
    timeLabel: formatEventTimeRange(event.startTime, event.endTime, event.timezone),
    isOnline: event.isOnline,
    placeLabel: getEventPlaceLabel(event, language),
    priceLabel: getClubEventPriceLabel(event),
    seatsLeft: await orFallback("seats left", findSeatsLeft(serviceClient, event), null),
  };
}

async function listClubEventCards(
  supabase: Supabase,
  communityId: string,
  now: Date,
  language: ClubLanguage,
) {
  const [ownEvents, coHostedEvents] = await Promise.all([
    listUpcomingOwnEvents(supabase, communityId, now, SHOWN_EVENT_COUNT),
    listUpcomingCoHostedEvents(supabase, communityId, now),
  ]);
  const events = mergeClubEvents([...ownEvents, ...coHostedEvents], SHOWN_EVENT_COUNT);
  const serviceClient = createServiceRoleClient();

  const nextEvent = findNextEvent(events, now);
  return {
    nextMeetupLabel: buildNextMeetupLabel(events, now, language),
    nextEvent: nextEvent && { slug: nextEvent.slug, coverUrl: nextEvent.coverUrl },
    events: await Promise.all(events.map((event) => toEventCard(serviceClient, event, language))),
  };
}

/** One of the two lists failing still leaves the other on the page. */
async function listClubPastEvents(
  supabase: Supabase,
  communityId: string,
  now: Date,
): Promise<ClubPastEvent[]> {
  const [ownEvents, coHostedEvents] = await Promise.all([
    orFallback("past events", listPastOwnEvents(supabase, communityId, now, PAST_EVENT_COUNT), []),
    orFallback(
      "co-hosted past events",
      listPastCoHostedEvents(supabase, communityId, now, PAST_EVENT_COUNT),
      [],
    ),
  ]);
  const events = mergePastEvents([...ownEvents, ...coHostedEvents], PAST_EVENT_COUNT);
  return events.filter(hasShowableDate);
}

/** Any text can be stored as a time zone, also by the communities this one hosts with. */
function hasShowableDate(event: ClubPastEvent) {
  try {
    formatClubEventDateRange(event);
    return true;
  } catch (error) {
    console.error(`Left the event ${event.slug} out of the club page:`, error);
    return false;
  }
}

async function listClubPhotoCards(
  communityId: string,
  language: ClubLanguage,
  photoAlts: ClubContent["photoAlts"],
): Promise<ClubPhoto[]> {
  const photos = await listClubPhotos(createServiceRoleClient(), communityId);
  return photos.map(({ takenOn, ...photo }) => ({
    ...photo,
    alt: photoAlts?.[photo.id] ?? photo.alt,
    dateLabel: formatClubPhotoDate(takenOn, language),
  }));
}

async function findClubViewer(
  supabase: Supabase,
  clubSite: ClubSite,
  user: { id: string; email?: string } | null,
): Promise<ClubViewer | null> {
  if (!user) return null;
  const [role, profile] = await Promise.all([
    orFallback("membership", findCommunityRole(supabase, clubSite.communityId, user.id), null),
    findProfile(supabase, user.id),
  ]);
  return {
    id: user.id,
    ...profile,
    email: user.email ?? null,
    isMember: role !== null,
    isManager: clubSite.communityOwnerId === user.id || role === "owner" || role === "admin",
  };
}

export async function loadClubHome({
  clubSite,
  supabase,
  findAuthUser,
}: {
  clubSite: ClubSite;
  supabase: Supabase;
  findAuthUser: () => Promise<{ id: string; email?: string } | null>;
}): Promise<ClubHome> {
  const { communityId, template } = clubSite;
  // The page gets the built deck. The stored one can hold texts for events not on the page yet.
  const { deck: deckContent, photoAlts, ...content } = clubSite.content;
  const language = content.language ?? "en";
  const now = new Date();
  const isDeck = template === "deck";
  const [viewer, memberCount, { events, nextMeetupLabel, nextEvent }, photos, pastEvents, counts] =
    await Promise.all([
      findAuthUser().then((user) => findClubViewer(supabase, clubSite, user)),
      orFallback("the member count", countCommunityMembers(supabase, communityId), null),
      orFallback("events", listClubEventCards(supabase, communityId, now, language), {
        events: [],
        nextMeetupLabel: null,
        nextEvent: null,
      }),
      orFallback("photos", listClubPhotoCards(communityId, language, photoAlts), []),
      isDeck ? listClubPastEvents(supabase, communityId, now) : [],
      isDeck && content.stats ? loadClubCounts(communityId, now) : null,
    ]);

  return {
    communityId,
    template,
    language,
    content,
    memberCount,
    nextMeetupLabel,
    nextEvent,
    events,
    photos,
    viewer,
    deck: isDeck
      ? buildDeckHome({ deckContent, photos, pastEvents, counts, memberCount, language })
      : null,
  };
}

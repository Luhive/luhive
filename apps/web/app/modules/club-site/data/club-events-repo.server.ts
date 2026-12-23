import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClubEvent } from "~/modules/club-site/model/club-home.types";
import type { Database } from "~/shared/models/database.types";
import type { Event } from "~/shared/models/entity.types";

const EVENT_COLUMNS =
  "id, slug, title, cover_url, start_time, end_time, timezone, event_type, location_name, capacity, price_minor, currency";

type EventColumns = Pick<
  Event,
  | "id"
  | "slug"
  | "title"
  | "cover_url"
  | "start_time"
  | "end_time"
  | "timezone"
  | "event_type"
  | "location_name"
  | "capacity"
  | "price_minor"
  | "currency"
>;

function toClubEvent(row: EventColumns): ClubEvent {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    coverUrl: row.cover_url,
    startTime: row.start_time,
    endTime: row.end_time,
    timezone: row.timezone,
    isOnline: row.event_type === "online",
    locationName: row.location_name,
    capacity: row.capacity,
    priceMinor: row.price_minor,
    currency: row.currency,
  };
}

/** Same rule as the hub: an event that is still running counts as upcoming. */
function upcomingFilter(now: Date) {
  const nowIso = now.toISOString();
  return `end_time.gte.${nowIso},and(end_time.is.null,start_time.gte.${nowIso})`;
}

export async function listUpcomingOwnEvents(
  supabase: SupabaseClient<Database>,
  communityId: string,
  now: Date,
  limit: number,
): Promise<ClubEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .eq("community_id", communityId)
    .eq("status", "published")
    .or(upcomingFilter(now))
    .order("start_time", { ascending: true })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data.map(toClubEvent);
}

export async function listUpcomingCoHostedEvents(
  supabase: SupabaseClient<Database>,
  communityId: string,
  now: Date,
): Promise<ClubEvent[]> {
  const { data, error } = await supabase
    .from("event_collaborations")
    .select(`event:events!event_collaborations_event_id_fkey!inner(${EVENT_COLUMNS})`)
    .eq("community_id", communityId)
    .eq("role", "co-host")
    .eq("status", "accepted")
    .eq("event.status", "published")
    .or(upcomingFilter(now), { referencedTable: "event" });
  if (error) throw new Error(error.message);
  return data.map(({ event }) => toClubEvent(event));
}

/** People who hold a seat, counted as the event page counts them. Needs the service role. */
export async function countGoingRegistrations(
  serviceClient: SupabaseClient<Database>,
  eventId: string,
): Promise<number> {
  const { count, error } = await serviceClient
    .from("event_registrations")
    .select("*", { count: "exact", head: true })
    .eq("event_id", eventId)
    .eq("is_verified", true)
    .eq("rsvp_status", "going")
    .eq("approval_status", "approved");
  if (error) throw new Error(error.message);
  return count ?? 0;
}

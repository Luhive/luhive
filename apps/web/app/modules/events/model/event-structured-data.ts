import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";
import { isPaidEvent } from "~/modules/events/utils/event-price-label";
import type { Event } from "~/shared/models/entity.types";

dayjs.extend(utc);
dayjs.extend(timezone);

const ATTENDANCE_MODES: Record<string, string> = {
  online: "https://schema.org/OnlineEventAttendanceMode",
  hybrid: "https://schema.org/MixedEventAttendanceMode",
};

/** The local time the page shows, with its offset. Search results show this time as it is. */
function toLocalTime(time: string, timeZone: string | null) {
  return dayjs(time).tz(timeZone ?? "UTC").format("YYYY-MM-DDTHH:mm:ssZ");
}

/** A hybrid event is in two places. */
function listEventLocations(event: Event, url: string) {
  const placeName = event.location_name || event.location_address;
  const hasPlace = event.event_type !== "online" && placeName;
  return [
    ...(hasPlace
      ? [{ "@type": "Place", name: placeName, address: event.location_address || placeName }]
      : []),
    ...(event.event_type === "in-person" ? [] : [{ "@type": "VirtualLocation", url }]),
  ];
}

type HostingCommunity = EventDetailLoaderData["hostingCommunities"][number];

type EventNodeInput = {
  data: Pick<EventDetailLoaderData, "event" | "hostingCommunities" | "isPastEvent">;
  url: string;
  imageUrl: string | null;
  /** The organizer's own page, when it has one on this site. */
  toOrganizerPage: (community: HostingCommunity) => { "@id": string; url: string } | null;
};

/** Only what the page shows. The meeting link is never part of it. */
export function buildEventNode({ data, url, imageUrl, toOrganizerPage }: EventNodeInput) {
  const { event, hostingCommunities, isPastEvent } = data;
  const locations = listEventLocations(event, url);
  const isPaid = isPaidEvent(event);

  return {
    "@type": "Event",
    "@id": `${url}#event`,
    name: event.title.trim(),
    url,
    startDate: toLocalTime(event.start_time, event.timezone),
    ...(event.end_time && { endDate: toLocalTime(event.end_time, event.timezone) }),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode:
      ATTENDANCE_MODES[event.event_type] ?? "https://schema.org/OfflineEventAttendanceMode",
    ...(event.description && { description: event.description.trim() }),
    ...(locations.length > 0 && { location: locations }),
    ...(imageUrl && { image: [imageUrl] }),
    organizer: hostingCommunities.map((community) => ({
      "@type": "Organization",
      name: community.name,
      ...toOrganizerPage(community),
    })),
    // Without a price here the event can still cost money at the door or on another website,
    // so it is not called free.
    ...(isPaid && { isAccessibleForFree: false }),
    // A finished event has nothing left to offer.
    ...(isPaid &&
      !isPastEvent && {
        offers: {
          "@type": "Offer",
          url,
          price: event.price_minor / 100,
          priceCurrency: event.currency,
        },
      }),
  };
}

import type { ClubBrand, ClubSite } from "~/modules/club-site/model/club-site.types";
import { toClubOrigin } from "~/modules/club-site/model/club-seo";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";
import type { Event } from "~/shared/models/entity.types";

/** Points from one node to the club's own, so machines see one organization on every page. */
function toOrganizationId(hostname: string) {
  return `${toClubOrigin(hostname)}/#organization`;
}

type ClubNodesInput = {
  site: Pick<ClubSite, "hostname" | "communityName" | "logoUrl" | "socialLinks" | "content">;
  url: string;
  description: string;
  imageUrl: string | null;
};

/** Who the club is, and the name Google can show above its results. */
export function buildClubNodes({ site, url, description, imageUrl }: ClubNodesInput) {
  const { hostname, communityName, logoUrl, socialLinks, content } = site;
  const homeUrl = `${toClubOrigin(hostname)}/`;
  const name = content.shortName ?? communityName;
  const otherNames = [...new Set([communityName, ...(content.seo?.alternateNames ?? [])])].filter(
    (otherName) => otherName !== name,
  );

  return [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      url: homeUrl,
      name,
      alternateName: [...otherNames, hostname],
      ...(content.languages && { inLanguage: content.languages }),
      publisher: { "@id": toOrganizationId(hostname) },
    },
    {
      "@type": "Organization",
      "@id": toOrganizationId(hostname),
      name,
      ...(otherNames.length > 0 && { alternateName: otherNames }),
      url: homeUrl,
      description,
      ...(logoUrl && { logo: logoUrl }),
      ...(imageUrl && { image: imageUrl }),
      ...(socialLinks.instagram && { sameAs: [socialLinks.instagram] }),
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      inLanguage: content.language ?? "en",
      isPartOf: { "@id": `${homeUrl}#website` },
      about: { "@id": toOrganizationId(hostname) },
    },
  ];
}

const ATTENDANCE_MODES: Record<string, string> = {
  online: "https://schema.org/OnlineEventAttendanceMode",
  hybrid: "https://schema.org/MixedEventAttendanceMode",
};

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

type EventNodeInput = {
  data: Pick<EventDetailLoaderData, "event" | "hostingCommunities" | "isPastEvent">;
  brand: Pick<ClubBrand, "hostname" | "communitySlug">;
  url: string;
  imageUrl: string | null;
};

/** Only what the page shows. The meeting link is never part of it. */
export function buildEventNode({ data, brand, url, imageUrl }: EventNodeInput) {
  const { event, hostingCommunities, isPastEvent } = data;
  const locations = listEventLocations(event, url);
  const price = (event.price_minor ?? 0) / 100;

  return {
    "@type": "Event",
    "@id": `${url}#event`,
    name: event.title.trim(),
    url,
    startDate: event.start_time,
    ...(event.end_time && { endDate: event.end_time }),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode:
      ATTENDANCE_MODES[event.event_type] ?? "https://schema.org/OfflineEventAttendanceMode",
    ...(event.description && { description: event.description.trim() }),
    ...(locations.length > 0 && { location: locations }),
    ...(imageUrl && { image: [imageUrl] }),
    isAccessibleForFree: price === 0,
    organizer: hostingCommunities.map((community) => ({
      "@type": "Organization",
      name: community.name,
      ...(community.slug === brand.communitySlug && {
        "@id": toOrganizationId(brand.hostname),
        url: `${toClubOrigin(brand.hostname)}/`,
      }),
    })),
    // A finished event has nothing left to offer.
    ...(!isPastEvent && {
      offers: { "@type": "Offer", url, price, priceCurrency: event.currency },
    }),
  };
}

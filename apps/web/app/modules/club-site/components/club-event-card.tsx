import { MapPin, Video } from "lucide-react";
import { Link } from "react-router";
import type { ClubEventCard as ClubEventCardData } from "~/modules/club-site/model/club-home.types";
import { Routes } from "~/shared/lib/routing/routes";

const COVER_TONES = ["#2b2033", "#3d2a4a", "#24302a", "#3a2626"];

function formatSeatsLeft(seatsLeft: number) {
  if (seatsLeft === 0) return "Full";
  return seatsLeft === 1 ? "1 seat left" : `${seatsLeft} seats left`;
}

type ClubEventCardProps = {
  event: ClubEventCardData;
  communitySlug: string;
  position: number;
};

export function ClubEventCard({ event, communitySlug, position }: ClubEventCardProps) {
  const PlaceIcon = event.isOnline ? Video : MapPin;

  return (
    <Link
      to={Routes.community.event(communitySlug, event.slug)}
      prefetch="intent"
      className="group block min-w-0 rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-(--club-primary)"
    >
      <div
        className="relative grid aspect-square place-items-center overflow-hidden rounded-xl"
        style={{ background: COVER_TONES[position % COVER_TONES.length] }}
      >
        {event.coverUrl ? (
          <img
            src={event.coverUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span
            aria-hidden
            className="line-clamp-5 px-6 text-center font-geologica text-[22px] font-semibold leading-tight text-white [overflow-wrap:anywhere] max-[760px]:px-3 max-[760px]:text-base"
          >
            {event.title}
          </span>
        )}
        {event.seatsLeft !== null && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-(--club-ink)">
            {formatSeatsLeft(event.seatsLeft)}
          </span>
        )}
      </div>
      <p className="mt-4.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium text-[#F06A2A] max-[760px]:text-xs">
        <span className="whitespace-nowrap">{event.dateLabel}</span>
        <span aria-hidden className="size-1 rounded-full bg-current opacity-70" />
        <span className="whitespace-nowrap">{event.timeLabel}</span>
      </p>
      <h3 className="mt-1.5 truncate text-[19px] font-medium leading-[1.4] tracking-[-0.02em] max-[760px]:text-base">
        {event.title}
      </h3>
      {event.placeLabel && (
        <p className="mt-1 flex min-w-0 items-center gap-1.5 text-sm text-(--club-muted) max-[760px]:text-xs">
          <PlaceIcon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
          <span className="truncate">{event.placeLabel}</span>
        </p>
      )}
    </Link>
  );
}

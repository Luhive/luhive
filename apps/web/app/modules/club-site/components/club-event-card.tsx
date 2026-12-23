import { Link } from "react-router";
import { ClubPinIcon } from "~/modules/club-site/components/club-icons";
import type { ClubEventCard as ClubEventCardData } from "~/modules/club-site/model/club-home.types";
import { toClubPath } from "~/modules/club-site/model/club-site-paths";
import { Routes } from "~/shared/lib/routing/routes";

const COVER_TONES = ["#2b2033", "#3d2a4a", "#24302a", "#3a2626"];
const PHOTO_BACKDROP = "#1d1a21";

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
  return (
    <Link
      to={toClubPath(Routes.community.event(communitySlug, event.slug), communitySlug)}
      prefetch="intent"
      className="group block min-w-0 outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)"
    >
      <div
        className="relative grid aspect-square place-items-center overflow-hidden rounded-xl"
        style={{
          background: event.coverUrl ? PHOTO_BACKDROP : COVER_TONES[position % COVER_TONES.length],
        }}
      >
        {event.coverUrl ? (
          <img
            src={event.coverUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-transform duration-300 ease-[ease] motion-reduce:transition-none group-hover:scale-[1.03]"
          />
        ) : (
          <span
            aria-hidden
            className="line-clamp-5 px-6 text-center font-geologica text-[22px] font-semibold text-white [overflow-wrap:anywhere] max-[760px]:line-clamp-3 max-[760px]:px-3 max-[760px]:text-[16px]"
          >
            {event.title}
          </span>
        )}
        {event.isThisWeek && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#F06A2A] px-2.5 py-1 text-[12px] font-semibold text-white">
            This week
          </span>
        )}
        {event.seatsLeft !== null && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-(--club-ink)">
            {formatSeatsLeft(event.seatsLeft)}
          </span>
        )}
      </div>
      <p className="mt-4.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px] font-medium text-[#F06A2A] max-[760px]:text-[12px]">
        <span className="whitespace-nowrap">{event.dateLabel}</span>
        <span aria-hidden className="size-1 rounded-full bg-current opacity-70" />
        <span className="whitespace-nowrap">{event.timeLabel}</span>
      </p>
      <h3 className="mt-1.5 truncate text-[19px] font-medium tracking-[-0.02em] max-[760px]:text-[16px]">
        {event.title}
      </h3>
      {event.placeLabel && (
        <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[14px] text-[color-mix(in_srgb,var(--club-muted)_78%,var(--club-background))] max-[760px]:text-[12px]">
          <ClubPinIcon className="size-3.5 shrink-0" />
          <span className="truncate">{event.placeLabel}</span>
        </p>
      )}
    </Link>
  );
}

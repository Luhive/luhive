import { Link } from "react-router";
import { ClubEventCard } from "~/modules/club-site/components/club-event-card";
import { ClubArrowIcon } from "~/modules/club-site/components/club-icons";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import type { ClubEventCard as ClubEventCardData } from "~/modules/club-site/model/club-home.types";
import { Routes } from "~/shared/lib/routing/routes";

function AllEventsLink({ communitySlug, className }: { communitySlug: string; className: string }) {
  return (
    <Link
      to={Routes.community.events(communitySlug)}
      className={`${className} h-13 items-center gap-3.5 rounded-full bg-(--club-surface) pl-5.5 pr-1.5 font-semibold outline-offset-3 hover:bg-[color-mix(in_srgb,var(--club-surface)_95%,var(--club-primary))] focus-visible:outline-2 focus-visible:outline-(--club-primary)`}
    >
      See all events
      <span className="grid size-10 place-items-center rounded-full bg-(--club-primary) text-white">
        <ClubArrowIcon className="size-4.5" />
      </span>
    </Link>
  );
}

type ClubEventsSectionProps = {
  intro: ClubContent["events"];
  events: ClubEventCardData[];
  communitySlug: string;
};

/** The link to all events is beside the title on wide screens and under the events on phones. */
export function ClubEventsSection({ intro, events, communitySlug }: ClubEventsSectionProps) {
  return (
    <section
      id="events"
      className="mx-auto w-[min(1120px,100%-40px)] scroll-mt-0 pt-26 max-[760px]:pt-18"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="font-geologica text-[clamp(34px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.04em]">
            {intro?.title ?? "Upcoming events"}
          </h2>
          {intro?.text && (
            <p className="mt-2.5 max-w-[640px] text-[18px] leading-[1.45] text-(--club-muted)">
              {intro.text}
            </p>
          )}
        </div>
        <AllEventsLink communitySlug={communitySlug} className="inline-flex max-[760px]:hidden" />
      </div>

      {events.length > 0 ? (
        <ul className="mt-9 grid grid-cols-4 items-start gap-6 max-[1100px]:grid-cols-2 max-[760px]:gap-4">
          {events.map((event, position) => (
            <li key={event.id} className="min-w-0">
              <ClubEventCard event={event} communitySlug={communitySlug} position={position} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-9 text-[18px] text-(--club-muted)">New meetups will be announced here.</p>
      )}

      <AllEventsLink
        communitySlug={communitySlug}
        className="mt-8 flex justify-between min-[760px]:hidden"
      />
    </section>
  );
}

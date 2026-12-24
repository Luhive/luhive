import { Link } from "react-router";
import { DeckCoverFace } from "~/modules/club-site/components/deck/deck-card-faces";
import {
  eventTitleClassName,
  mutedTextClassName,
  pillClassName,
  textLinkClassName,
  titleLinkClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckCoverPair } from "~/modules/club-site/components/deck/deck-cover-pair";
import { DeckNextEventPanel } from "~/modules/club-site/components/deck/deck-next-event-panel";
import { DeckRows } from "~/modules/club-site/components/deck/deck-rows";
import type { ClubEventCard, ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS, type ClubLabels } from "~/modules/club-site/model/club-labels";
import { CLUB_EVENTS_PATH, toClubPath } from "~/modules/club-site/model/club-site-paths";
import { NEXT_EVENT_COVER } from "~/modules/club-site/model/deck-fan-layout";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

/** "Main hall · 20 AZN · 12 seats left" */
function getEventDetails(event: ClubEventCard, labels: ClubLabels) {
  const { placeLabel, priceLabel, seatsLeft } = event;
  const seatsLabel = seatsLeft === 0 ? labels.registrationFull : labels.seatsLeft(seatsLeft ?? 0);
  return [placeLabel, priceLabel, seatsLeft === null ? null : seatsLabel]
    .filter(Boolean)
    .join(" · ");
}

type DeckNextEventProps = { home: ClubHome; communitySlug: string };

/** The next event, with the ones after it as rows. Render it only when there is one. */
export function DeckNextEvent({ home, communitySlug }: DeckNextEventProps) {
  const [event, ...laterEvents] = home.events;
  const labels = CLUB_LABELS[home.language];
  const getEventPath = (slug: string) =>
    toClubPath(Routes.community.event(communitySlug, slug), communitySlug);
  const eventPath = getEventPath(event.slug);
  const details = getEventDetails(event, labels);
  // `nextEvent` is the first one that has not started yet.
  const isHappeningNow = home.nextEvent?.slug !== event.slug;
  const allEventsLink = (
    <Link to={CLUB_EVENTS_PATH} prefetch="intent" className={textLinkClassName}>
      {labels.allEvents}
    </Link>
  );

  return (
    <DeckNextEventPanel
      title={home.content.events?.title ?? labels.nextEvent}
      poster={
        <DeckCoverPair
          cover={NEXT_EVENT_COVER}
          label={{
            text: isHappeningNow ? labels.happeningNow : `${event.dateLabel}, ${event.timeLabel}`,
            tone: "accent",
            isPinned: true,
          }}
          underTone="primary"
          to={eventPath}
        >
          <DeckCoverFace
            coverUrl={event.coverUrl}
            title={event.title}
            tone="ink"
            cardWidth={NEXT_EVENT_COVER.place.width}
          />
        </DeckCoverPair>
      }
    >
      <h3 className={cn(eventTitleClassName, "w-full")}>
        <Link to={eventPath} prefetch="intent" className={titleLinkClassName}>
          {event.title}
        </Link>
      </h3>
      {details && <p className={mutedTextClassName}>{details}</p>}
      {home.content.events?.text && (
        <p className={mutedTextClassName}>{home.content.events.text}</p>
      )}
      <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 empty:hidden">
        {event.seatsLeft !== 0 && (
          <Link to={eventPath} prefetch="intent" className={pillClassName}>
            {labels.register}
          </Link>
        )}
        {laterEvents.length === 0 && allEventsLink}
      </div>
      {laterEvents.length > 0 && (
        <div className="mt-4 w-full">
          <DeckRows
            rows={laterEvents.map(({ id, slug, title, dateLabel }) => ({
              key: id,
              name: (
                <Link to={getEventPath(slug)} prefetch="intent" className={titleLinkClassName}>
                  {title}
                </Link>
              ),
              note: dateLabel,
            }))}
          />
          <div className="mt-2 -ml-3">{allEventsLink}</div>
        </div>
      )}
    </DeckNextEventPanel>
  );
}

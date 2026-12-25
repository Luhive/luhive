import { useEffect } from "react";
import type { HubEventSummary } from "~/modules/hub/model/hub-types";
import { ExploreEventCard } from "~/modules/hub/components/explore-event-card";
import { HubEmptyMessage } from "~/modules/hub/components/hub-empty-message";
import {
  eventGridClassName,
  sectionClassName,
} from "~/modules/hub/components/hub-grid-layout";
import { HubSectionHeader } from "~/modules/hub/components/hub-section-header";
import { HubSectionMoreButton } from "~/modules/hub/components/hub-section-more-button";
import { NoUpcomingEventsNotice } from "~/modules/hub/components/no-upcoming-events-notice";
import { PastEventsBlock } from "~/modules/hub/components/past-events-block";
import { useEventsExpandedParam } from "~/modules/hub/hooks/use-events-expanded-param";
import { useSectionExpansion } from "~/modules/hub/hooks/use-section-expansion";
import { consumeOpenedLink } from "~/modules/hub/utils/consume-opened-link";
import { getRiseDelayMs } from "~/modules/hub/utils/get-rise-delay-ms";
import { matchesSearchQuery } from "~/modules/hub/utils/matches-search-query";

const PREVIEW_COUNT = 8;
/** Below one full desktop row of upcoming events, past events fill the section by default. */
const FEW_UPCOMING_THRESHOLD = 4;
const HEADING_ID = "explore-events-heading";
const LIST_ID = "explore-events-list";

type ExploreEventsSectionProps = {
  upcomingEvents: HubEventSummary[];
  pastEvents: Promise<HubEventSummary[]>;
  normalizedQuery: string;
};

export function ExploreEventsSection({
  upcomingEvents,
  pastEvents,
  normalizedQuery,
}: ExploreEventsSectionProps) {
  const { sectionRef, isExpanded, toggle } = useSectionExpansion<HTMLElement>(
    useEventsExpandedParam(),
  );
  const isSearching = normalizedQuery.length > 0;

  useEffect(() => {
    if (consumeOpenedLink() && isExpanded) {
      sectionRef.current?.scrollIntoView({ block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, when the section first appears
  }, []);

  const matches = upcomingEvents.filter((event) =>
    matchesSearchQuery(normalizedQuery, [event.title, event.locationName, event.communityName]),
  );
  const hasUpcomingEvents = upcomingEvents.length > 0;
  const isShowingAll = isExpanded || isSearching;
  const visible = isShowingAll ? matches : matches.slice(0, PREVIEW_COUNT);
  const hasFewUpcomingEvents = upcomingEvents.length < FEW_UPCOMING_THRESHOLD;
  const shouldShowPastEvents = isShowingAll || hasFewUpcomingEvents;
  const canToggle = !isSearching && !hasFewUpcomingEvents;

  let pastEmptyMessage: string | null = null;
  if (!hasUpcomingEvents) {
    pastEmptyMessage = isSearching ? "No events match your search." : "No past events yet.";
  } else if (isExpanded && !isSearching) {
    pastEmptyMessage = "No past events yet.";
  }

  return (
    <section ref={sectionRef} aria-labelledby={HEADING_ID} className={sectionClassName}>
      <HubSectionHeader
        id={HEADING_ID}
        title="Explore Events"
        isExpanded={isExpanded}
        onToggle={canToggle ? toggle : undefined}
        controlsId={LIST_ID}
        toggleClassName="max-sm:hidden"
      />

      <div
        id={LIST_ID}
        className={
          hasUpcomingEvents
            ? "flex w-full flex-col gap-10 sm:gap-14"
            : "flex w-full flex-col gap-8 sm:gap-10"
        }
      >
        {!hasUpcomingEvents ? (
          isSearching ? null : <NoUpcomingEventsNotice />
        ) : visible.length === 0 ? (
          <HubEmptyMessage>No upcoming events match your search.</HubEmptyMessage>
        ) : (
          <div className={eventGridClassName}>
            {visible.map((event, index) => (
              <ExploreEventCard
                key={event.id}
                event={event}
                riseDelayMs={getRiseDelayMs(index < PREVIEW_COUNT ? index : index - PREVIEW_COUNT)}
              />
            ))}
          </div>
        )}

        {shouldShowPastEvents && (
          <PastEventsBlock
            pastEvents={pastEvents}
            normalizedQuery={normalizedQuery}
            emptyMessage={pastEmptyMessage}
            isLeading={!hasUpcomingEvents}
          />
        )}
      </div>

      {canToggle && (
        <HubSectionMoreButton
          label="See all events"
          isExpanded={isExpanded}
          onToggle={toggle}
          controlsId={LIST_ID}
        />
      )}
    </section>
  );
}

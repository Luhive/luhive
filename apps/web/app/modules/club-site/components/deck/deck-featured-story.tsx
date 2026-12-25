import { Link } from "react-router";
import {
  eventTitleClassName,
  mutedTextClassName,
  panelClassName,
  titleLinkClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckCoverFan } from "~/modules/club-site/components/deck/deck-cover-fan";
import { DeckRows } from "~/modules/club-site/components/deck/deck-rows";
import { DeckStoryFan } from "~/modules/club-site/components/deck/deck-story-fan";
import { DECK_ANCHORS, getStoryAnchor } from "~/modules/club-site/model/deck-anchors";
import type { DeckStory } from "~/modules/club-site/model/deck.types";
import { getStorySummary } from "~/modules/club-site/model/deck-words";
import { cn } from "~/shared/lib/utils/cn";

/** With fewer cards than this, the event's cover joins them. */
const MIN_FAN_CARD_COUNT = 3;

type DeckFeaturedStoryProps = {
  story: DeckStory;
  eventPath: string;
  /** The page has a photo section the cards can lead to. */
  hasGallery: boolean;
};

/** The large panel. */
export function DeckFeaturedStory({ story, eventPath, hasGallery }: DeckFeaturedStoryProps) {
  return (
    <article
      id={getStoryAnchor(story.slug)}
      className={cn(
        panelClassName,
        "grid scroll-mt-5 grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] items-center gap-8 py-16 pr-[4%] pl-[5.5%]",
        "max-[860px]:scroll-mt-2.5 max-[860px]:grid-cols-1 max-[860px]:gap-9 max-[860px]:px-5.5 max-[860px]:pt-11 max-[860px]:pb-9",
      )}
    >
      <div className="min-w-0">
        <h3 className={cn(eventTitleClassName, "text-[clamp(32px,3.2vw,46px)] leading-[1.15]")}>
          <Link to={eventPath} prefetch="intent" className={titleLinkClassName}>
            {story.title}
          </Link>
        </h3>
        <p className={cn(mutedTextClassName, "mt-3.5")}>{getStorySummary(story)}</p>
        {story.results.length > 0 && (
          <div className="mt-7.5">
            <DeckRows
              isNumbered
              rows={story.results.map(({ name, note }, index) => ({ key: `${index}`, name, note }))}
            />
          </div>
        )}
      </div>
      <div className="min-w-0 max-[860px]:order-first">
        {story.cards.length < MIN_FAN_CARD_COUNT ? (
          <DeckCoverFan story={story} to={eventPath} className="max-w-[520px]" />
        ) : (
          <DeckStoryFan
            cards={story.cards}
            to={hasGallery ? { hash: DECK_ANCHORS.gallery } : undefined}
          />
        )}
      </div>
    </article>
  );
}

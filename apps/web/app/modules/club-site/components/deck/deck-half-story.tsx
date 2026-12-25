import { Link } from "react-router";
import {
  eventTitleClassName,
  mutedTextClassName,
  panelClassName,
  titleLinkClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckCoverFan } from "~/modules/club-site/components/deck/deck-cover-fan";
import { getStoryAnchor } from "~/modules/club-site/model/deck-anchors";
import type { DeckStory } from "~/modules/club-site/model/deck.types";
import { getStorySummary } from "~/modules/club-site/model/deck-words";
import { cn } from "~/shared/lib/utils/cn";

/** A panel for one past event, two of them side by side. */
export function DeckHalfStory({ story, eventPath }: { story: DeckStory; eventPath: string }) {
  return (
    <article
      id={getStoryAnchor(story.slug)}
      className={cn(
        panelClassName,
        "flex min-w-0 scroll-mt-5 flex-col items-center gap-3.5 px-10 pt-16 pb-13 text-center",
        "max-[860px]:scroll-mt-2.5 max-[860px]:px-5.5 max-[860px]:pt-11 max-[860px]:pb-10",
      )}
    >
      <DeckCoverFan story={story} to={eventPath} className="mb-4.5 max-w-[520px]" />
      <h3 className={cn(eventTitleClassName, "max-w-full")}>
        <Link to={eventPath} prefetch="intent" className={titleLinkClassName}>
          {story.title}
        </Link>
      </h3>
      <p className={cn(mutedTextClassName, "max-w-[430px]")}>{getStorySummary(story)}</p>
    </article>
  );
}

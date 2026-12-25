import { DeckFeaturedStory } from "~/modules/club-site/components/deck/deck-featured-story";
import { DeckHalfStory } from "~/modules/club-site/components/deck/deck-half-story";
import { DeckSectionHeading } from "~/modules/club-site/components/deck/deck-section-heading";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import { toClubPath } from "~/modules/club-site/model/club-site-paths";
import { DECK_ANCHORS } from "~/modules/club-site/model/deck-anchors";
import type { DeckHome } from "~/modules/club-site/model/deck.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type DeckPastEventsProps = Pick<DeckHome, "featuredStory" | "stories"> & {
  intro: NonNullable<ClubContent["pastEvents"]>;
  communitySlug: string;
  hasGallery: boolean;
};

/** One large panel and the rest in pairs. The last one takes the full width when it is alone. */
export function DeckPastEvents({
  featuredStory,
  stories,
  intro,
  communitySlug,
  hasGallery,
}: DeckPastEventsProps) {
  if (!featuredStory && stories.length === 0) return null;
  const getEventPath = (slug: string) =>
    toClubPath(Routes.community.event(communitySlug, slug), communitySlug);
  return (
    <section id={DECK_ANCHORS.pastEvents}>
      <DeckSectionHeading title={intro.title} text={intro.text} />
      {featuredStory && (
        <DeckFeaturedStory
          story={featuredStory}
          eventPath={getEventPath(featuredStory.slug)}
          hasGallery={hasGallery}
        />
      )}
      {stories.length > 0 && (
        <div
          className={cn(
            "grid grid-cols-2 gap-5 *:last:odd:col-span-full max-[860px]:grid-cols-1 max-[860px]:gap-2.5",
            featuredStory && "mt-5 max-[860px]:mt-2.5",
          )}
        >
          {stories.map((story) => (
            <DeckHalfStory key={story.slug} story={story} eventPath={getEventPath(story.slug)} />
          ))}
        </div>
      )}
    </section>
  );
}

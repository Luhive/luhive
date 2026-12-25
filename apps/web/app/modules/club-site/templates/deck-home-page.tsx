import deckCss from "~/modules/club-site/components/deck/deck.css?inline";
import { DeckClosing } from "~/modules/club-site/components/deck/deck-closing";
import { DeckFooter } from "~/modules/club-site/components/deck/deck-footer";
import { DeckHeader } from "~/modules/club-site/components/deck/deck-header";
import { DeckHero } from "~/modules/club-site/components/deck/deck-hero";
import { DeckNextEvent } from "~/modules/club-site/components/deck/deck-next-event";
import { DeckNoEvent } from "~/modules/club-site/components/deck/deck-no-event";
import { DeckPastEvents } from "~/modules/club-site/components/deck/deck-past-events";
import { DeckSectionHeading } from "~/modules/club-site/components/deck/deck-section-heading";
import { DeckStats } from "~/modules/club-site/components/deck/deck-stats";
import { DeckWheel } from "~/modules/club-site/components/deck/deck-wheel";
import { useClubBrand } from "~/modules/club-site/hooks/use-club-brand";
import { useTrackClubVisit } from "~/modules/club-site/hooks/use-track-club-visit";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { DECK_ANCHORS } from "~/modules/club-site/model/deck-anchors";
import type { DeckHome } from "~/modules/club-site/model/deck.types";
import { WHEEL_MIN_PHOTO_COUNT } from "~/modules/club-site/model/deck-wheel";
import type { VisitAnalytics } from "~/modules/community/utils/visit-tracker";
import { JoinQuestionsPrompt } from "~/modules/join-questions/components/join-questions-prompt";

type DeckHomePageProps = {
  home: ClubHome & { deck: DeckHome };
  visitAnalytics: VisitAnalytics;
};

/** The page at `/` for clubs with the `deck` template: their photos and events as cards. */
export function DeckHomePage({ home, visitAnalytics }: DeckHomePageProps) {
  const brand = useClubBrand();
  useTrackClubVisit({
    communityId: home.communityId,
    communitySlug: brand?.communitySlug,
    analytics: visitAnalytics,
  });
  if (!brand) return null;

  const { viewer, content, deck } = home;
  const labels = CLUB_LABELS[home.language];
  const hasNextEvent = home.events.length > 0;
  const hasPastEvents = deck.featuredStory !== null || deck.stories.length > 0;
  const hasGallery = deck.gallery.length >= WHEEL_MIN_PHOTO_COUNT;
  const pastEventsAnchor = hasPastEvents ? DECK_ANCHORS.pastEvents : null;

  return (
    <div
      lang={home.language}
      className="relative min-h-screen overflow-x-clip bg-(--club-background) p-5 font-sans text-[18px] leading-normal text-(--club-ink) max-[860px]:p-2.5 max-[860px]:text-[17px]"
    >
      {/* Here and not as a side effect: the template loads lazily, so an imported stylesheet
          would arrive after the first paint. */}
      <style dangerouslySetInnerHTML={{ __html: deckCss }} />
      <DeckHeader
        brand={brand}
        viewer={viewer}
        hasPastEvents={hasPastEvents}
        hasGallery={hasGallery}
      />
      <main>
        <DeckHero
          home={home}
          brand={brand}
          cards={deck.hero}
          eventsAnchor={hasNextEvent ? DECK_ANCHORS.nextEvent : pastEventsAnchor}
        />
        {hasNextEvent ? (
          <DeckNextEvent home={home} communitySlug={brand.communitySlug} />
        ) : (
          <DeckNoEvent home={home} communityName={brand.displayName} />
        )}
        <DeckPastEvents
          featuredStory={deck.featuredStory}
          stories={deck.stories}
          intro={content.pastEvents ?? { title: labels.pastEvents }}
          communitySlug={brand.communitySlug}
          hasGallery={hasGallery}
        />
        {deck.stats && (
          <DeckStats stats={deck.stats} home={home} communityName={brand.displayName} />
        )}
        {hasGallery ? (
          <section id={DECK_ANCHORS.gallery}>
            <DeckSectionHeading
              title={content.gallery?.title ?? labels.gallery}
              text={content.gallery?.text}
              className="pb-4.5 max-[860px]:pb-4.5"
            />
            <DeckWheel photos={deck.gallery} language={home.language} />
          </section>
        ) : (
          <div className="h-5 max-[860px]:h-2.5" />
        )}
        <DeckClosing closing={deck.closing} home={home} communityName={brand.displayName} />
      </main>
      <DeckFooter brand={brand} />
      {viewer?.isMember && !viewer.isManager && (
        <JoinQuestionsPrompt communityId={home.communityId} communityName={brand.communityName} />
      )}
    </div>
  );
}

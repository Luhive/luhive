import { Link } from "react-router";
import { DeckCard } from "~/modules/club-site/components/deck/deck-card";
import { DeckPhotoFace } from "~/modules/club-site/components/deck/deck-card-faces";
import {
  mutedTextClassName,
  panelClassName,
  textLinkClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckFan } from "~/modules/club-site/components/deck/deck-fan";
import { DeckMembership } from "~/modules/club-site/components/deck/deck-membership";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { buildDeckBubbles, getDeckLabel } from "~/modules/club-site/model/deck-bubbles";
import { getHeroFanLayout } from "~/modules/club-site/model/deck-fan-layout";
import type { DeckHeroCard } from "~/modules/club-site/model/deck.types";
import { getStoryAnchor } from "~/modules/club-site/model/deck-anchors";
import { cn } from "~/shared/lib/utils/cn";

function HeroFan({ cards }: { cards: DeckHeroCard[] }) {
  const layout = getHeroFanLayout(cards.length);
  const bubbles = buildDeckBubbles(cards.map(getDeckLabel), layout);
  return (
    <DeckFan
      layout={layout}
      entrance="load"
      className="mt-11.5 w-[min(74%,1080px)] max-[860px]:mt-7 max-[860px]:w-[88%]"
    >
      {cards.map((card, index) => (
        <DeckCard
          key={`${index}-${card.photo.id}`}
          place={layout.cards[index]}
          order={index}
          bubble={bubbles[index]}
          to={card.storySlug ? { hash: getStoryAnchor(card.storySlug) } : undefined}
        >
          <DeckPhotoFace photo={card.photo} loading="eager" />
        </DeckCard>
      ))}
    </DeckFan>
  );
}

type DeckHeroProps = {
  home: ClubHome;
  brand: ClubBrand;
  cards: DeckHeroCard[];
  /** Where "See events" leads. Null when the page has no events at all. */
  eventsAnchor: string | null;
};

/** The first panel. The header lies on its top 98 pixels, 74 on phones. */
export function DeckHero({ home, brand, cards, eventsAnchor }: DeckHeroProps) {
  const { name, tagline } = home.content;
  const labels = CLUB_LABELS[home.language];
  return (
    <section
      className={cn(
        panelClassName,
        "pt-33.5 pb-16 text-center max-[860px]:pt-26 max-[860px]:pb-11",
      )}
    >
      <h1 className="px-6 text-[clamp(40px,5.3vw,78px)] font-medium leading-[1.08] tracking-[-0.035em] text-balance wrap-anywhere whitespace-pre-line max-[860px]:px-3.5">
        {name}
      </h1>
      {cards.length > 0 && <HeroFan cards={cards} />}
      {tagline && (
        <p
          className={cn(
            mutedTextClassName,
            "mx-auto mt-6.5 max-w-[608px] px-6 max-[860px]:mt-5.5 max-[860px]:px-4.5",
          )}
        >
          {tagline}
        </p>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-x-3 gap-y-1.5 px-3.5 max-[860px]:mt-5.5">
        <DeckMembership home={home} communityName={brand.displayName} />
        {eventsAnchor && (
          <Link to={{ hash: eventsAnchor }} className={textLinkClassName}>
            {labels.seeEvents}
          </Link>
        )}
      </div>
    </section>
  );
}

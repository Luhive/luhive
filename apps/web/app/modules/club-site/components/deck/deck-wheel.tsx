import { ChevronLeft, ChevronRight } from "lucide-react";
import { DeckPhotoFace } from "~/modules/club-site/components/deck/deck-card-faces";
import { roundButtonClassName } from "~/modules/club-site/components/deck/deck-class-names";
import { useDeckView } from "~/modules/club-site/hooks/use-deck-view";
import { useDeckWheel } from "~/modules/club-site/hooks/use-deck-wheel";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { listWheelSlots } from "~/modules/club-site/model/deck-wheel";
import type { DeckPhoto } from "~/modules/club-site/model/deck.types";

/** Photos this far outside the view are loaded before they turn into it. */
const PRELOADED_SLOTS = 2;

type DeckWheelProps = { photos: DeckPhoto[]; language: ClubLanguage };

/** Photos on a large wheel. Buttons and swipes turn it one photo at a time or further. */
export function DeckWheel({ photos, language }: DeckWheelProps) {
  const { ref, view } = useDeckView<HTMLDivElement>();
  const { turnRef, turnStyle, step, reach, showPrevious, showNext, dragHandlers } =
    useDeckWheel(ref);
  const labels = CLUB_LABELS[language];
  const isNearScreen = view === "first" || view === "again";

  return (
    <div
      ref={ref}
      data-view={view}
      className="deck-wheel -mx-5 -mb-30 select-none max-[860px]:-mx-2.5 max-[860px]:mb-0"
      {...dragHandlers}
    >
      <div ref={turnRef} className="deck-wheel-turn" style={turnStyle}>
        {listWheelSlots(step, photos.length).map(({ slot, photoIndex, degrees, distance }) => {
          const isInView = distance <= reach;
          const isNeeded = isNearScreen && distance <= reach + PRELOADED_SLOTS;
          return (
            <div
              key={slot}
              className="deck-wheel-slot"
              style={{ transform: `rotate(${degrees}deg)` }}
              aria-hidden={!isInView}
            >
              <DeckPhotoFace
                photo={photos[photoIndex]}
                loading={isNeeded ? "eager" : "lazy"}
                isDescribed={isInView}
              />
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-0 bottom-37 flex justify-center gap-3 max-[860px]:bottom-5.5">
        <button
          type="button"
          aria-label={labels.previousPhoto}
          onClick={showPrevious}
          className={roundButtonClassName}
        >
          <ChevronLeft className="size-5" strokeWidth={1.8} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={labels.nextPhoto}
          onClick={showNext}
          className={roundButtonClassName}
        >
          <ChevronRight className="size-5" strokeWidth={1.8} aria-hidden />
        </button>
      </div>
    </div>
  );
}

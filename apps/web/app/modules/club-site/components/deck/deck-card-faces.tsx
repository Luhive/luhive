import type { ReactNode } from "react";
import { DECK_TONE_COLORS } from "~/modules/club-site/components/deck/deck-tones";
import type { DeckTone } from "~/modules/club-site/model/club-content";
import {
  getTitleCardFontSize,
  getWordCardFontSize,
  listWordCardLines,
} from "~/modules/club-site/model/deck-words";
import type { DeckPhoto } from "~/modules/club-site/model/deck.types";
import { cn } from "~/shared/lib/utils/cn";

export const deckFaceClassName =
  "flex size-full flex-col overflow-hidden rounded-[clamp(14px,1.7cqw,22px)] bg-white shadow-[0_1px_2px_rgba(23,24,26,0.12),0_14px_30px_-8px_rgba(23,24,26,0.28)]";

type DeckPhotoFaceProps = {
  photo: DeckPhoto;
  loading: "eager" | "lazy";
  /** False when the photo is out of view or repeats one that was described. */
  isDescribed?: boolean;
};

export function DeckPhotoFace({ photo, loading, isDescribed = true }: DeckPhotoFaceProps) {
  return (
    <span className={deckFaceClassName}>
      <img
        src={photo.url}
        alt={isDescribed ? photo.alt : ""}
        width={photo.width}
        height={photo.height}
        loading={loading}
        decoding="async"
        draggable={false}
        className="block size-full object-cover"
        style={{ objectPosition: `${photo.focusX}% 50%` }}
      />
    </span>
  );
}

type DeckWordFaceProps = {
  words: string;
  tone: DeckTone;
  cardWidth: number;
  /** Words stand where the card is not covered: low on the left, high on the right. */
  isOnRight?: boolean;
};

export function DeckWordFace({ words, tone, cardWidth, isOnRight = false }: DeckWordFaceProps) {
  const { background, text } = DECK_TONE_COLORS[tone];
  return (
    <span
      className={cn(
        deckFaceClassName,
        "px-[10%] pt-[9%] pb-[10%] font-medium leading-[1.05] tracking-[-0.03em] wrap-anywhere",
        isOnRight ? "justify-start text-right" : "justify-end text-left",
      )}
      style={{
        background,
        color: text,
        fontSize: `clamp(14px, ${getWordCardFontSize(words, cardWidth)}cqw, 40px)`,
      }}
    >
      {listWordCardLines(words).map((line, index) => (
        <span key={index} className="block">
          {line}
        </span>
      ))}
    </span>
  );
}

/** An event's cover in its own shape, or its title when it has none. */
export function DeckCoverFace({
  coverUrl,
  title,
  tone,
  cardWidth,
}: {
  coverUrl: string | null;
  title: string;
  /** Behind the title. */
  tone: DeckTone;
  cardWidth: number;
}) {
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={title}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn(deckFaceClassName, "deck-cover block")}
      />
    );
  }
  const { background, text } = DECK_TONE_COLORS[tone];
  return (
    <span
      className={cn(
        deckFaceClassName,
        "deck-cover justify-end p-[10%] text-left font-medium leading-[1.12] tracking-[-0.025em] wrap-anywhere",
      )}
      style={{
        background,
        color: text,
        fontSize: `clamp(13px, ${getTitleCardFontSize(title, cardWidth)}cqw, 40px)`,
      }}
    >
      <span className="line-clamp-6">{title}</span>
    </span>
  );
}

/** The dashed card that waits for something. */
export function DeckBlankFace({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <span
      className={cn(
        deckFaceClassName,
        "items-center justify-center border-2 border-dashed border-[#8b9099] text-(--club-ink)",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A plain coloured card under a cover. */
export function DeckUnderCard({ tone }: { tone: DeckTone }) {
  return (
    <span
      aria-hidden
      className={cn("deck-card-under", deckFaceClassName)}
      style={{ background: DECK_TONE_COLORS[tone].background }}
    />
  );
}

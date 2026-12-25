import type { CSSProperties } from "react";
import { DECK_TONE_COLORS } from "~/modules/club-site/components/deck/deck-tones";
import type { DeckBubble as DeckBubbleData } from "~/modules/club-site/model/deck-bubbles";

/** The label above a card, inside the card's body. */
export function DeckBubble({ bubble }: { bubble: DeckBubbleData }) {
  const { background, text } = DECK_TONE_COLORS[bubble.tone];
  return (
    <span
      className="deck-bubble"
      data-quiet={bubble.isPinned ? undefined : ""}
      data-phone-hidden={bubble.isHiddenOnPhones ? "" : undefined}
      style={
        {
          "--order-desktop": bubble.order,
          "--order-phone": bubble.phoneOrder,
          "--bubble-color": background,
        } as CSSProperties
      }
    >
      <span className="deck-bubble-pop">
        <span
          className="deck-bubble-text rounded-full px-[17px] py-[9px] text-center text-[16px] font-medium leading-tight tracking-normal text-balance max-[860px]:px-[13px] max-[860px]:py-[7px] max-[860px]:text-[14px]"
          style={{ background, color: text }}
        >
          {bubble.text}
        </span>
      </span>
    </span>
  );
}

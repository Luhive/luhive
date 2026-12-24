import type { CSSProperties, ReactNode } from "react";
import { useDeckView } from "~/modules/club-site/hooks/use-deck-view";
import type { DeckFanLayout } from "~/modules/club-site/model/deck-fan-layout";
import { cn } from "~/shared/lib/utils/cn";

type DeckFanProps = {
  layout: DeckFanLayout;
  /**
   * How the cards arrive. load: dealt at once, for the first fan. deal: dealt when seen.
   * land: the cover is put down on its card. sides: played from both sides.
   */
  entrance: "load" | "deal" | "land" | "sides";
  /** Sets the width, which everything in the fan is measured in. */
  className?: string;
  children: ReactNode;
};

export function DeckFan({ layout, entrance, className, children }: DeckFanProps) {
  const { ref, view } = useDeckView<HTMLDivElement>();
  return (
    <div className={cn("deck-hand mx-auto w-full", className)}>
      <div
        ref={ref}
        className="deck-fan"
        data-entrance={entrance}
        data-view={view}
        style={
          {
            "--fan-height": layout.height,
            "--fan-phone-height": layout.phoneHeight,
          } as CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
}

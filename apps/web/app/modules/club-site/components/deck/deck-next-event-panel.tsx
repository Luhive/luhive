import type { ReactNode } from "react";
import {
  panelClassName,
  sectionTitleClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DECK_ANCHORS } from "~/modules/club-site/model/deck-anchors";
import { cn } from "~/shared/lib/utils/cn";

type DeckNextEventPanelProps = {
  title: string;
  /** The poster on its card. On phones it comes first. */
  poster: ReactNode;
  children: ReactNode;
};

/** The second panel, with and without an upcoming event. */
export function DeckNextEventPanel({ title, poster, children }: DeckNextEventPanelProps) {
  return (
    <section
      id={DECK_ANCHORS.nextEvent}
      className={cn(
        panelClassName,
        "mt-5 grid scroll-mt-5 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-10 px-[7%] py-18",
        "max-[860px]:mt-2.5 max-[860px]:scroll-mt-2.5 max-[860px]:grid-cols-1 max-[860px]:gap-7.5 max-[860px]:px-5.5 max-[860px]:pt-11 max-[860px]:pb-12",
      )}
    >
      <div className="flex min-w-0 flex-col items-start gap-4.5">
        <h2 className={cn(sectionTitleClassName, "mb-5.5 max-[860px]:mb-2")}>{title}</h2>
        {children}
      </div>
      <div className="mx-auto w-full max-w-[430px] max-[860px]:order-first max-[860px]:max-w-[300px]">
        {poster}
      </div>
    </section>
  );
}

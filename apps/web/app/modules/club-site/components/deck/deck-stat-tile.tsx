import type { ReactNode } from "react";
import { DeckNumber } from "~/modules/club-site/components/deck/deck-number";
import { useDeckView } from "~/modules/club-site/hooks/use-deck-view";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import { cn } from "~/shared/lib/utils/cn";

type DeckStatTileProps = {
  count: number;
  label: string;
  /** A smaller second line. */
  note?: string | null;
  language: ClubLanguage;
  colors: { background: string; text: string };
  className?: string;
  /** The drawing. It fills the space over the number. */
  children: ReactNode;
};

/** One number of the club under a drawing about it. */
export function DeckStatTile({
  count,
  label,
  note,
  language,
  colors,
  className,
  children,
}: DeckStatTileProps) {
  const { ref, view } = useDeckView<HTMLDivElement>(0.4);
  return (
    <div
      ref={ref}
      data-view={view}
      className={cn(
        "deck-stat relative flex min-h-[320px] min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-[32px] p-7",
        "max-[860px]:min-h-[250px] max-[860px]:rounded-3xl max-[860px]:p-4.5",
        className,
      )}
      style={{ background: colors.background, color: colors.text }}
    >
      {children}
      <p className="leading-tight font-medium">
        <span className="block text-[clamp(56px,5.6vw,88px)] leading-none tracking-[-0.045em] max-[860px]:text-[54px]">
          <DeckNumber count={count} language={language} />
        </span>
        <span className="mt-1 block text-[18px] tracking-[-0.01em] text-balance max-[860px]:text-[16px]">
          {label}
        </span>
        {note && <span className="mt-1 block text-[15px] font-normal">{note}</span>}
      </p>
    </div>
  );
}

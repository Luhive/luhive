import type { CSSProperties, ReactNode } from "react";
import { useDeckView } from "~/modules/club-site/hooks/use-deck-view";

type DeckRowsProps = {
  /** Numbered rows are a ranking. */
  isNumbered?: boolean;
  rows: { key: string; name: ReactNode; note: string | null }[];
};

/** Lines with a name on the left and a note on the right: results, or later events. */
export function DeckRows({ isNumbered = false, rows }: DeckRowsProps) {
  const { ref, view } = useDeckView<HTMLDivElement>(0.1);
  const List = isNumbered ? "ol" : "ul";
  return (
    <div ref={ref} data-view={view} className="deck-rows w-full">
      <List className="text-[20px] tracking-[-0.01em]">
        {rows.map(({ key, name, note }, index) => (
          <li
            key={key}
            className="flex items-baseline gap-3.5 border-t border-[#dcdde0] py-[13px]"
            style={{ "--order": index } as CSSProperties}
          >
            {isNumbered && (
              <span aria-hidden className="text-(--club-muted) tabular-nums">
                {index + 1}
              </span>
            )}
            <span className="min-w-0 flex-1 font-medium wrap-anywhere">{name}</span>
            {note && (
              <span className="max-w-1/2 text-right text-(--club-muted) tabular-nums">{note}</span>
            )}
          </li>
        ))}
      </List>
    </div>
  );
}

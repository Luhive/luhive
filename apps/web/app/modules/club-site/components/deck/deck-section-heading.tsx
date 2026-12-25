import {
  mutedTextClassName,
  sectionTitleClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { cn } from "~/shared/lib/utils/cn";

type DeckSectionHeadingProps = { title: string; text?: string; className?: string };

/** The heading of a section that stands between the panels. */
export function DeckSectionHeading({ title, text, className }: DeckSectionHeadingProps) {
  return (
    <div
      className={cn(
        "px-6 pt-32 pb-13 text-center max-[860px]:px-3.5 max-[860px]:pt-19 max-[860px]:pb-7.5",
        className,
      )}
    >
      <h2 className={sectionTitleClassName}>{title}</h2>
      {text && <p className={cn(mutedTextClassName, "mx-auto mt-4 max-w-[560px]")}>{text}</p>}
    </div>
  );
}

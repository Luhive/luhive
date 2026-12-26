import type { ReactNode } from "react";
import { cn } from "~/shared/lib/utils/cn";

type RecapRowProps = {
  /** What stands in the margin: a date, or the name of a section. Above the content on phones. */
  margin?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** The one layout of the feed and of a recap: a margin on the left, the content on the right. */
export function RecapRow({ margin, children, className }: RecapRowProps) {
  return (
    <div
      className={cn(
        "grid gap-y-3 md:grid-cols-[160px_minmax(0,1fr)] md:gap-x-10",
        className,
      )}
    >
      <div className={cn("min-w-0", !margin && "max-md:hidden")}>{margin}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A section of a recap with its name in the margin. */
export function RecapSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <RecapRow
        margin={<h2 className="text-sm leading-7 text-muted-foreground">{title}</h2>}
        className="gap-y-2"
      >
        <div className="max-w-[600px]">{children}</div>
      </RecapRow>
    </section>
  );
}

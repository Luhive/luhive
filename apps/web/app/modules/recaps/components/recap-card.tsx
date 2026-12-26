import { Link } from "react-router";
import { RecapImage } from "~/modules/recaps/components/recap-image";
import { formatRecapDate, RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapListItem } from "~/modules/recaps/model/recap.types";
import { Badge } from "~/shared/components/ui/badge";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type RecapCardProps = {
  recap: RecapListItem;
  /** `h3` where the cards are below a section heading. */
  headingLevel?: "h2" | "h3";
  /** The newest recap: photo and text side by side on wide screens. */
  isFeatured?: boolean;
};

export function RecapCard({ recap, headingLevel: Heading = "h2", isFeatured }: RecapCardProps) {
  return (
    <Link
      to={Routes.recaps.detail(recap.slug, recap.language)}
      prefetch="intent"
      lang={recap.language}
      hrefLang={recap.language}
      className={cn(
        "group flex min-w-0 flex-col gap-4 rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4",
        isFeatured && "md:grid md:grid-cols-[3fr_2fr] md:items-center md:gap-10",
      )}
    >
      <div className="overflow-hidden rounded-2xl">
        <RecapImage
          photo={recap.cover}
          isFirst={isFeatured}
          isDecorative
          className="aspect-[3/2] w-full object-cover transition-transform duration-300 ease-out-strong group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          {recap.isDraft && <Badge variant="outline">{RECAP_LABELS[recap.language].draft}</Badge>}
          <time dateTime={recap.eventDate}>{formatRecapDate(recap.eventDate, recap.language)}</time>
          <span aria-hidden>·</span>
          <span>{recap.communityName}</span>
        </p>
        <Heading
          className={cn(
            "text-balance text-xl font-semibold leading-snug text-foreground",
            isFeatured && "md:text-3xl md:leading-tight",
          )}
        >
          {recap.title}
        </Heading>
        <p
          className={cn(
            "text-pretty text-[15px] leading-relaxed text-muted-foreground",
            isFeatured && "md:text-base",
          )}
        >
          {recap.shortSummary}
        </p>
      </div>
    </Link>
  );
}

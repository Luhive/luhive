import { Link, useViewTransitionState } from "react-router";
import { RecapDate } from "~/modules/recaps/components/recap-date";
import { RecapImage } from "~/modules/recaps/components/recap-image";
import {
  COVER_TRANSITION_NAME,
  photoStripClassName,
  singlePhotoClassName,
  stripPhotoClassName,
} from "~/modules/recaps/components/recap-photo-strip";
import { RecapRow } from "~/modules/recaps/components/recap-row";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapListItem } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type RecapFeedItemProps = {
  recap: RecapListItem;
  /** The one at the top of the page. Its cover should not wait. */
  isFirst: boolean;
};

export function RecapFeedItem({ recap, isFirst }: RecapFeedItemProps) {
  const path = Routes.recaps.detail(recap.slug, recap.language);
  const isOpeningOrClosing = useViewTransitionState(path);
  const photos = [recap.cover, ...recap.photos];

  return (
    <article>
      <RecapRow
        margin={
          <div className="flex items-baseline gap-2 md:sticky md:top-28 md:flex-col md:gap-1">
            <RecapDate date={recap.eventDate} language={recap.language} />
            <p className="min-w-0 truncate text-sm text-muted-foreground max-md:before:mr-2 max-md:before:content-['·'] md:max-w-full md:whitespace-normal">
              {recap.communityName}
            </p>
            {recap.isDraft && (
              <p className="text-sm text-primary">{RECAP_LABELS[recap.language].draft}</p>
            )}
          </div>
        }
      >
        <div className={photos.length > 1 ? photoStripClassName : undefined}>
          {/* The title below is the same link, so keyboards and screen readers get it once. */}
          <Link
            to={path}
            prefetch="intent"
            viewTransition
            tabIndex={-1}
            aria-hidden
            className={photos.length > 1 ? "flex w-max gap-2" : "block"}
          >
            {photos.map((photo, index) => (
              <RecapImage
                key={photo.src}
                photo={photo}
                isFirst={isFirst && index === 0}
                isDecorative
                className={photos.length > 1 ? stripPhotoClassName : singlePhotoClassName}
                style={
                  isOpeningOrClosing && index === 0
                    ? { viewTransitionName: COVER_TRANSITION_NAME }
                    : undefined
                }
              />
            ))}
          </Link>
        </div>
        <Link
          to={path}
          prefetch="intent"
          viewTransition
          className={cn(
            "group mt-5 block max-w-[600px] rounded-md text-lg leading-snug outline-none md:text-xl md:leading-snug",
            "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4",
          )}
        >
          <h2 className="text-balance font-semibold">{recap.title}</h2>
          <p className="mt-1 text-pretty text-muted-foreground transition-colors duration-150 pointer-fine:group-hover:text-foreground">
            {recap.shortSummary}
          </p>
        </Link>
      </RecapRow>
    </article>
  );
}

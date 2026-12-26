import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BlogImage } from "~/modules/blog/components/blog-image";
import {
  COVER_TRANSITION_NAME,
  singlePhotoClassName,
  stripClassName,
  stripPhotoClassName,
} from "~/modules/blog/components/blog-strip-class-names";
import { useDragScroll } from "~/modules/blog/hooks/use-drag-scroll";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type { BlogLanguage, BlogPhoto } from "~/modules/blog/model/blog.types";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils/cn";

const arrowClassName =
  "rounded-full text-muted-foreground active:scale-[0.96] hover:bg-muted hover:text-foreground";

type BlogGalleryProps = { photos: BlogPhoto[]; language: BlogLanguage };

/** All photos of a post, the cover first. Swipe, or drag them or use the arrows with a mouse. */
export function BlogGallery({ photos, language }: BlogGalleryProps) {
  const labels = BLOG_LABELS[language];
  const stripRef = useRef<HTMLDivElement>(null);
  const isStrip = photos.length > 1;
  useDragScroll(stripRef);

  const scroll = (direction: 1 | -1) => {
    const strip = stripRef.current;
    if (!strip) return;
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollBy({
      left: direction * strip.clientWidth * 0.7,
      behavior: isCalm ? "auto" : "smooth",
    });
  };

  return (
    <div>
      <div
        ref={stripRef}
        role="group"
        aria-label={labels.photos}
        tabIndex={isStrip ? 0 : undefined}
        className={cn(
          "rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          isStrip && stripClassName,
        )}
      >
        <div className={isStrip ? "flex w-max gap-2" : undefined}>
          {photos.map((photo, index) => (
            <figure key={photo.src}>
              <BlogImage
                photo={photo}
                isFirst={index === 0}
                className={isStrip ? stripPhotoClassName : singlePhotoClassName}
                style={index === 0 ? { viewTransitionName: COVER_TRANSITION_NAME } : undefined}
              />
              {photo.caption && (
                // As wide as the photo, however long it is.
                <figcaption className="w-0 min-w-full pt-2 text-sm leading-snug text-muted-foreground">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
      {isStrip && (
        <div className="-ml-2 mt-2 hidden pointer-fine:flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label={labels.previousPhoto}
            onClick={() => scroll(-1)}
            className={arrowClassName}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={labels.nextPhoto}
            onClick={() => scroll(1)}
            className={arrowClassName}
          >
            <ArrowRight />
          </Button>
        </div>
      )}
    </div>
  );
}

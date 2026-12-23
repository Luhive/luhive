import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { KeyboardEvent, RefObject } from "react";
import type { ClubPhoto } from "~/modules/club-site/model/club-home.types";

const controlClassName =
  "absolute grid size-11 place-items-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const fadeClassName =
  "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0";

type ClubLightboxProps = {
  photos: ClubPhoto[];
  /** Null when closed. */
  position: number | null;
  onPositionChange: (position: number | null) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
};

export function ClubLightbox({
  photos,
  position,
  onPositionChange,
  returnFocusRef,
}: ClubLightboxProps) {
  const photo = position === null ? undefined : photos[position];
  const hasSeveral = photos.length > 1;

  const showPhoto = (step: number) => {
    if (position === null) return;
    onPositionChange((position + step + photos.length) % photos.length);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") showPhoto(-1);
    if (event.key === "ArrowRight") showPhoto(1);
  };

  return (
    <DialogPrimitive.Root open={!!photo} onOpenChange={(open) => !open && onPositionChange(null)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={`fixed inset-0 z-50 bg-[rgba(20,14,24,0.88)] ${fadeClassName}`}
        />
        {photo && (
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className={`fixed inset-0 z-50 flex items-center justify-center p-6 outline-none ${fadeClassName}`}
            onClick={(event) => event.target === event.currentTarget && onPositionChange(null)}
            onKeyDown={handleKeyDown}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              returnFocusRef.current?.focus();
            }}
          >
            <DialogPrimitive.Title className="sr-only">
              Photo {(position ?? 0) + 1} of {photos.length}
            </DialogPrimitive.Title>
            <img
              src={photo.url}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              className="h-auto max-h-[calc(100dvh-144px)] w-auto max-w-[min(1100px,100%)] rounded-2xl"
            />
            <p
              aria-live="polite"
              className="pointer-events-none absolute inset-x-6 bottom-6 text-center text-sm font-medium text-white"
            >
              {[photo.dateLabel, photo.caption].filter(Boolean).join(" · ")}
            </p>
            {hasSeveral && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => showPhoto(-1)}
                  className={`${controlClassName} left-3 top-1/2 -translate-y-1/2`}
                >
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => showPhoto(1)}
                  className={`${controlClassName} right-3 top-1/2 -translate-y-1/2`}
                >
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </>
            )}
            <DialogPrimitive.Close aria-label="Close" className={`${controlClassName} right-3 top-3`}>
              <X className="size-5" aria-hidden />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        )}
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

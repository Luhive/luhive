import { useRef, useState } from "react";
import { Link } from "react-router";
import { ClubLightbox } from "~/modules/club-site/components/club-lightbox";
import type { ClubContent } from "~/modules/club-site/model/club-content";
import {
  getClubGalleryLayout,
  type ClubGalleryTile,
} from "~/modules/club-site/model/club-gallery-layout";
import type { ClubPhoto } from "~/modules/club-site/model/club-home.types";

const desktopColumns = { 1: "col-span-1", 2: "col-span-2", 4: "col-span-4" };
const desktopRows = { 1: "row-span-1", 2: "row-span-2" };
const phoneColumns = {
  1: "max-[760px]:col-span-1",
  2: "max-[760px]:col-span-2",
  4: "max-[760px]:col-span-2",
};
const phoneRows = { 1: "max-[760px]:row-span-1", 2: "max-[760px]:row-span-2" };

function getTileClassName({ desktop, phone }: ClubGalleryTile) {
  return [
    desktopColumns[desktop.columns],
    desktopRows[desktop.rows],
    phoneColumns[phone.columns],
    phoneRows[phone.rows],
  ].join(" ");
}

type ClubGallerySectionProps = {
  intro: ClubContent["gallery"];
  photos: ClubPhoto[];
  nextEvent: { url: string; coverUrl: string | null } | null;
  instagramUrl: string | null;
};

export function ClubGallerySection({
  intro,
  photos,
  nextEvent,
  instagramUrl,
}: ClubGallerySectionProps) {
  const [openPosition, setOpenPosition] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  if (photos.length === 0) return null;
  const layout = getClubGalleryLayout(photos.length);

  return (
    <section id="inside" className="mx-auto w-[min(1120px,100%-40px)] pt-26 max-[760px]:pt-18">
      <h2 className="font-geologica text-[clamp(34px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.04em]">
        {intro?.title ?? "Inside the club"}
      </h2>
      {intro?.text && (
        <p className="mt-2.5 max-w-[640px] text-lg leading-[1.45] text-(--club-muted)">
          {intro.text}
        </p>
      )}

      <ul className="mt-8 grid auto-rows-[220px] grid-cols-4 gap-3 max-[760px]:auto-rows-[180px] max-[760px]:grid-cols-2 max-[760px]:gap-2">
        {photos.map((photo, position) => {
          const isFeature = position === 0;
          return (
            <li key={photo.id} className={`min-w-0 ${getTileClassName(layout[position])}`}>
              <button
                type="button"
                aria-label={photo.alt}
                aria-haspopup="dialog"
                onClick={(event) => {
                  openerRef.current = event.currentTarget;
                  setOpenPosition(position);
                }}
                className="relative block size-full cursor-zoom-in overflow-hidden rounded-[20px] bg-[#d9cfd6] text-left outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary) max-[760px]:rounded-2xl"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover"
                />
                {isFeature && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-[200px] bg-linear-to-b from-transparent to-[rgba(26,18,31,0.6)]"
                  />
                )}
                {photo.dateLabel && (
                  <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-[5px] text-xs font-semibold text-(--club-ink)">
                    {photo.dateLabel}
                  </span>
                )}
                {photo.caption &&
                  (isFeature ? (
                    <span className="absolute inset-x-6 bottom-6 line-clamp-3 font-geologica text-2xl font-semibold leading-[1.2] tracking-[-0.02em] text-white max-[760px]:inset-x-4 max-[760px]:bottom-4 max-[760px]:text-[19px]">
                      {photo.caption}
                    </span>
                  ) : (
                    <span className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate rounded-full bg-[rgba(42,30,48,0.75)] px-2.5 py-[5px] text-[13px] font-semibold text-white max-[760px]:text-xs">
                      {photo.caption}
                    </span>
                  ))}
              </button>
            </li>
          );
        })}
      </ul>

      {(nextEvent || instagramUrl) && (
        <div className="mt-8 flex flex-col items-center gap-5">
          {nextEvent && (
            <Link
              to={nextEvent.url}
              className="inline-flex min-h-13.5 items-center justify-center gap-3 rounded-full bg-(--club-surface) px-7 py-1.5 text-center font-semibold outline-offset-3 transition-[scale,background-color] duration-150 motion-reduce:transition-none hover:bg-[color-mix(in_srgb,var(--club-surface)_95%,var(--club-primary))] focus-visible:outline-2 focus-visible:outline-(--club-primary) active:scale-[0.98] has-[img]:pl-1.5 max-[760px]:w-full max-[760px]:gap-2 max-[760px]:px-4 max-[760px]:text-[15px]"
            >
              {nextEvent.coverUrl && (
                <img
                  src={nextEvent.coverUrl}
                  alt=""
                  loading="lazy"
                  className="size-10.5 shrink-0 rounded-full object-cover"
                />
              )}
              Save a seat at the next meetup 💜
            </Link>
          )}
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm text-[15px] font-semibold outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)"
            >
              More moments on Instagram →
            </a>
          )}
        </div>
      )}

      <ClubLightbox
        photos={photos}
        position={openPosition}
        onPositionChange={setOpenPosition}
        returnFocusRef={openerRef}
      />
    </section>
  );
}

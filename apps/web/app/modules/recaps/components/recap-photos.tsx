import { RecapImage } from "~/modules/recaps/components/recap-image";
import type { RecapPhoto } from "~/modules/recaps/model/recap.types";

type RecapPhotosProps = { title: string; photos: RecapPhoto[] };

/** Columns, so wide and tall photos both keep their shape. */
export function RecapPhotos({ title, photos }: RecapPhotosProps) {
  if (photos.length === 0) return null;

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold leading-tight">{title}</h2>
      <div className={photos.length > 1 ? "gap-5 sm:columns-2" : undefined}>
        {photos.map((photo) => (
          <figure key={photo.src} className="mb-5 break-inside-avoid space-y-2">
            <RecapImage photo={photo} className="h-auto w-full rounded-2xl" />
            {photo.caption && (
              <figcaption className="text-sm leading-relaxed text-muted-foreground">
                {photo.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}

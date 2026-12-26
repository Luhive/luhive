import type { CSSProperties } from "react";
import type { RecapPhoto } from "~/modules/recaps/model/recap.types";
import { cn } from "~/shared/lib/utils/cn";

type RecapImageProps = {
  photo: RecapPhoto;
  /** For the photo at the top of a page, which should not wait. */
  isFirst?: boolean;
  /** Next to a title that already says it, screen readers skip the photo. */
  isDecorative?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function RecapImage({ photo, isFirst, isDecorative, className, style }: RecapImageProps) {
  return (
    <img
      src={photo.src}
      width={photo.width}
      height={photo.height}
      alt={isDecorative ? "" : photo.alt}
      loading={isFirst ? "eager" : "lazy"}
      fetchPriority={isFirst ? "high" : undefined}
      style={style}
      className={cn("block bg-muted", className)}
    />
  );
}

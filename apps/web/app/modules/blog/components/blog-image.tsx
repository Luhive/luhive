import type { CSSProperties } from "react";
import type { BlogPhoto } from "~/modules/blog/model/blog.types";
import { cn } from "~/shared/lib/utils/cn";

type BlogImageProps = {
  photo: BlogPhoto;
  /** For the photo at the top of a page, which should not wait. */
  isFirst?: boolean;
  /** Next to a title that already says it, screen readers skip the photo. */
  isDecorative?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function BlogImage({ photo, isFirst, isDecorative, className, style }: BlogImageProps) {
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

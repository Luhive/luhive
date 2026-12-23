import type { SVGProps } from "react";
import type { ClubValue } from "~/modules/club-site/model/club-content";

function StrokeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  );
}

export function WhatsappIcon({
  outlineOnly = false,
  ...props
}: SVGProps<SVGSVGElement> & { outlineOnly?: boolean }) {
  return (
    <StrokeIcon strokeWidth={1.8} {...props}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5Z" />
      {!outlineOnly && (
        <path
          d="M9 9.2c0 3 2.6 5.6 5.8 5.8l.9-1.4-1.7-.9-.8.7c-1-.4-2-1.4-2.4-2.4l.7-.8-.9-1.7L9 9.2Z"
          fill="currentColor"
          stroke="none"
        />
      )}
    </StrokeIcon>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <StrokeIcon strokeWidth={1.8} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
    </StrokeIcon>
  );
}

export function ClubArrowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <StrokeIcon viewBox="0 0 20 20" strokeWidth={1.9} {...props}>
      <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" />
    </StrokeIcon>
  );
}

export function ClubPinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <StrokeIcon viewBox="0 0 16 16" strokeWidth={1.3} {...props}>
      <path d="M8 14s5-4.2 5-8A5 5 0 0 0 3 6c0 3.8 5 8 5 8Z" />
      <circle cx="8" cy="6" r="1.7" />
    </StrokeIcon>
  );
}

export function ClubValueIcon({
  icon,
  ...props
}: SVGProps<SVGSVGElement> & { icon: ClubValue["icon"] }) {
  switch (icon) {
    case "chat":
      return (
        <StrokeIcon {...props}>
          <path
            d="M4 6.5A2.5 2.5 0 0 1 6.5 4h7A2.5 2.5 0 0 1 16 6.5v4a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3v-3H6.5"
            strokeLinecap="butt"
          />
          <path d="M19 9.5v4.5a2 2 0 0 1-2 2h-.5v2.5L13.5 16H11" />
        </StrokeIcon>
      );
    case "cards":
      return (
        <StrokeIcon {...props}>
          <rect x="4" y="6" width="12" height="15" rx="2" />
          <path d="M8 3h10a2 2 0 0 1 2 2v12M7.5 11h5M7.5 14.5h3.5" />
        </StrokeIcon>
      );
    case "heart":
      return (
        <StrokeIcon {...props}>
          <path d="M12 19.5s-7-4.3-7-9.3A3.7 3.7 0 0 1 12 8a3.7 3.7 0 0 1 7 2.2c0 5-7 9.3-7 9.3Z" />
        </StrokeIcon>
      );
  }
}

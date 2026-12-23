import { cn } from "~/shared/lib/utils/cn";

type ClubLogoProps = {
  name: string;
  logoUrl: string | null;
  /** Size and text size. */
  className: string;
};

/** The community's logo, or its first letter when it has none. */
export function ClubLogo({ name, logoUrl, className }: ClubLogoProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt=""
        className={cn("shrink-0 rounded-full bg-(--club-surface) object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-(--club-surface) font-geologica font-semibold text-(--club-primary)",
        className,
      )}
    >
      {name.trim().charAt(0).toLocaleUpperCase()}
    </span>
  );
}

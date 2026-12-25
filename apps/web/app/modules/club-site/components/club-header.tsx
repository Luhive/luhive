import { Link } from "react-router";
import { ClubLanguageMenu } from "~/modules/club-site/components/club-language-menu";
import { ClubLogo } from "~/modules/club-site/components/club-logo";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { HubProfileMenu } from "~/modules/hub/components/hub-profile-menu";
import type { HubViewer } from "~/modules/hub/model/hub-types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

const linkClassName =
  "shrink-0 outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)";

const loginClassName =
  "inline-flex h-10 shrink-0 items-center rounded-full bg-(--club-surface) px-4.5 text-[15px] font-semibold outline-offset-3 hover:bg-[color-mix(in_srgb,var(--club-surface)_92%,var(--club-primary))] focus-visible:outline-2 focus-visible:outline-(--club-primary) max-[760px]:px-4 max-[760px]:text-[14px]";

type ClubHeaderProps = {
  brand: ClubBrand;
  /** Null when nobody is signed in. */
  viewer: HubViewer | null;
  /** Owners and admins get a link to the dashboard. */
  isManager: boolean;
  /** False on a club page without photos, which has nothing to link to. */
  hasGallery?: boolean;
};

export function ClubHeader({ brand, viewer, isManager, hasGallery = true }: ClubHeaderProps) {
  const labels = CLUB_LABELS[brand.language];

  return (
    <header
      // The page itself says it is English.
      lang={brand.language === "en" ? undefined : brand.language}
      className="mx-auto flex w-[min(1120px,100%-40px)] items-center justify-between gap-4 py-5 font-inter leading-[1.4] text-(--club-ink) antialiased"
    >
      <Link
        to={brand.homePath}
        className="flex min-w-0 items-center gap-2.5 font-geologica text-[17px] font-semibold tracking-[-0.01em] outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)"
      >
        <ClubLogo name={brand.displayName} logoUrl={brand.logoUrl} className="size-9 text-base" />
        <span className="truncate">{brand.displayName}</span>
      </Link>

      <nav
        aria-label={labels.mainNavigation}
        className="flex shrink-0 items-center gap-5 text-[15px] font-medium sm:gap-7"
      >
        {hasGallery && (
          <Link
            to={{ pathname: brand.homePath, hash: "inside" }}
            className={`${linkClassName} text-(--club-muted) max-[760px]:hidden`}
          >
            {labels.insideTheClub}
          </Link>
        )}
        {isManager && (
          // A full page load: the dashboard is on luhive.com, where the server sends this address.
          <a href={Routes.dashboard.overview(brand.communitySlug)} className={linkClassName}>
            {labels.dashboard}
          </a>
        )}
        <ClubLanguageMenu
          brand={brand}
          className={cn(linkClassName, "min-h-11 min-w-11 cursor-pointer")}
        />
        {viewer ? (
          <HubProfileMenu viewer={viewer} />
        ) : (
          <Link to={Routes.login} className={loginClassName}>
            {labels.login}
          </Link>
        )}
      </nav>
    </header>
  );
}

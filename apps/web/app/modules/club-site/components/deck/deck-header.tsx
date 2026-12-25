import { Link } from "react-router";
import { ClubLogo } from "~/modules/club-site/components/club-logo";
import { ClubLanguageMenu } from "~/modules/club-site/components/club-language-menu";
import { InstagramIcon } from "~/modules/club-site/components/club-icons";
import {
  focusClassName,
  navLinkClassName,
  roundButtonClassName,
  smallPillClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import type { ClubViewer } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { DECK_ANCHORS } from "~/modules/club-site/model/deck-anchors";
import { HubProfileMenu } from "~/modules/hub/components/hub-profile-menu";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type DeckHeaderProps = {
  brand: ClubBrand;
  /** Null when nobody is signed in. */
  viewer: ClubViewer | null;
  hasPastEvents: boolean;
  hasGallery: boolean;
};

/**
 * Lies on the top of the first panel, 98 pixels high, 74 on phones. Phones keep the logo and
 * the account, because the page itself is the menu there.
 */
export function DeckHeader({ brand, viewer, hasPastEvents, hasGallery }: DeckHeaderProps) {
  const labels = CLUB_LABELS[brand.language];
  const { instagram } = brand.socialLinks;
  return (
    <header className="absolute inset-x-5 top-5 z-3 flex h-24.5 items-center justify-between gap-5 px-10 max-[860px]:inset-x-2.5 max-[860px]:top-2.5 max-[860px]:h-18.5 max-[860px]:gap-2 max-[860px]:px-3.5">
      <Link
        to={brand.homePath}
        className={cn(
          "flex min-w-0 items-center gap-3 rounded-full text-[20px] font-medium tracking-[-0.02em] max-[860px]:gap-[9px] max-[860px]:text-[18px]",
          focusClassName,
        )}
      >
        <ClubLogo
          name={brand.displayName}
          logoUrl={brand.logoUrl}
          className="size-10.5 text-[18px] max-[860px]:size-9.5"
        />
        <span className="truncate">{brand.displayName}</span>
      </Link>
      <nav
        aria-label={labels.mainNavigation}
        className="flex shrink-0 items-center gap-8 text-[16px] font-medium max-[860px]:gap-2.5"
      >
        {/* Not plain anchors: React Router puts the page back after the second click on one. */}
        <Link
          to={{ hash: DECK_ANCHORS.nextEvent }}
          className={cn(navLinkClassName, "max-[1024px]:hidden")}
        >
          {labels.nextEvent}
        </Link>
        {hasPastEvents && (
          <Link
            to={{ hash: DECK_ANCHORS.pastEvents }}
            className={cn(navLinkClassName, "max-[860px]:hidden")}
          >
            {labels.events}
          </Link>
        )}
        {hasGallery && (
          <Link
            to={{ hash: DECK_ANCHORS.gallery }}
            className={cn(navLinkClassName, "max-[860px]:hidden")}
          >
            {labels.gallery}
          </Link>
        )}
        {viewer?.isManager && (
          // A full page load: the dashboard is on luhive.com, where the server sends this address.
          <a href={Routes.dashboard.overview(brand.communitySlug)} className={navLinkClassName}>
            {labels.dashboard}
          </a>
        )}
        <div className="flex items-center gap-2.5">
          <ClubLanguageMenu
            brand={brand}
            className={cn(roundButtonClassName, "size-11.5 text-[15px] font-medium")}
          />
          {instagram && (
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className={cn(
                roundButtonClassName,
                "size-11.5",
                // Also in the footer, so it makes room first.
                viewer?.isManager ? "max-[600px]:hidden" : "max-[430px]:hidden",
              )}
            >
              <InstagramIcon className="size-5" />
            </a>
          )}
          {viewer ? (
            <HubProfileMenu
              viewer={{
                id: viewer.id,
                full_name: viewer.name,
                avatar_url: viewer.avatarUrl,
                email: viewer.email,
                managedCommunities: [],
              }}
            />
          ) : (
            <Link to={Routes.login} className={smallPillClassName}>
              {labels.login}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

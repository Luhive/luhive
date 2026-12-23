import { Link } from "react-router";
import { ClubLogo } from "~/modules/club-site/components/club-logo";
import { useClubLogout } from "~/modules/club-site/hooks/use-club-logout";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { Routes } from "~/shared/lib/routing/routes";

const linkClassName =
  "shrink-0 outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)";

type ClubHeaderProps = {
  brand: ClubBrand;
  /** Null when nobody is signed in. */
  viewer: { name: string | null } | null;
  /** False on a club page without photos, which has nothing to link to. */
  hasGallery?: boolean;
};

export function ClubHeader({ brand, viewer, hasGallery = true }: ClubHeaderProps) {
  const logOut = useClubLogout();

  return (
    <header className="mx-auto flex w-[min(1120px,100%-40px)] items-center justify-between gap-4 py-5 font-inter leading-[1.4] text-(--club-ink) antialiased">
      <Link
        to={Routes.home}
        className="flex min-w-0 items-center gap-2.5 font-geologica text-[17px] font-semibold tracking-[-0.01em] outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)"
      >
        <ClubLogo name={brand.communityName} logoUrl={brand.logoUrl} className="size-9 text-base" />
        <span className="truncate">{brand.communityName}</span>
      </Link>

      <nav aria-label="Main" className="flex shrink-0 items-center gap-5 text-[15px] font-medium sm:gap-7">
        {hasGallery && (
          <Link
            to={{ pathname: Routes.home, hash: "inside" }}
            className={`${linkClassName} text-(--club-muted) max-[760px]:hidden`}
          >
            Inside the club
          </Link>
        )}
        {viewer && (
          <>
            <Link
              to={Routes.profile}
              className="max-w-[200px] truncate outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary) max-[760px]:max-w-[90px]"
            >
              <span className="max-[760px]:hidden">{viewer.name || "Profile"}</span>
              <span className="min-[760px]:hidden">{viewer.name?.split(" ")[0] || "Profile"}</span>
            </Link>
            <button type="button" onClick={logOut} className={`${linkClassName} text-(--club-muted)`}>
              Log out
            </button>
          </>
        )}
      </nav>
    </header>
  );
}

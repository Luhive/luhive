import LuhiveLogo from "~/assets/images/LuhiveLogo.svg";
import { ClubLogo } from "~/modules/club-site/components/club-logo";
import { useClubBrand } from "~/modules/club-site/hooks/use-club-brand";

/** Luhive's logo, or the club's own on its address. */
export function AuthLogo({ className }: { className: string }) {
  const clubBrand = useClubBrand();
  if (!clubBrand) return <img src={LuhiveLogo} alt="Luhive logo" className={className} />;
  return (
    <ClubLogo name={clubBrand.communityName} logoUrl={clubBrand.logoUrl} className={className} />
  );
}

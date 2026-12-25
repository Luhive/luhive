import { useClubBrand } from "~/modules/club-site/hooks/use-club-brand";
import { type ClubLanguage, FALLBACK_LANGUAGE } from "~/modules/club-site/model/club-content";

/** The language of the club site the visitor is on. Always English on luhive.com. */
export function useClubLanguage(): ClubLanguage {
  return useClubBrand()?.language ?? FALLBACK_LANGUAGE;
}

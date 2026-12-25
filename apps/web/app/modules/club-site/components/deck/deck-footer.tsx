import { InstagramIcon, WhatsappIcon } from "~/modules/club-site/components/club-icons";
import { navLinkClassName } from "~/modules/club-site/components/deck/deck-class-names";
import { LuhiveCredit } from "~/modules/club-site/components/luhive-credit";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { cn } from "~/shared/lib/utils/cn";

const iconLinkClassName = cn(navLinkClassName, "min-w-11 justify-center");

/** One quiet line under the last panel. */
export function DeckFooter({ brand }: { brand: ClubBrand }) {
  const { instagram, whatsapp } = brand.socialLinks;
  return (
    <footer className="flex items-center justify-between gap-4 px-7 pt-6 pb-2 max-[860px]:px-1 max-[860px]:pt-4 max-[860px]:pb-1.5">
      <div className="flex">
        {instagram && (
          <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={iconLinkClassName}>
            <InstagramIcon className="size-6" />
          </a>
        )}
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={CLUB_LABELS[brand.language].whatsappGroup}
            className={iconLinkClassName}
          >
            <WhatsappIcon className="size-6" outlineOnly />
          </a>
        )}
      </div>
      <LuhiveCredit language={brand.language} className={cn(navLinkClassName, "px-3")} />
    </footer>
  );
}

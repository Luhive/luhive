import { navLinkClassName } from "~/modules/club-site/components/deck/deck-class-names";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { cn } from "~/shared/lib/utils/cn";

const linkClassName = cn(navLinkClassName, "min-h-11");

/** One quiet line under the last panel. */
export function DeckFooter({ brand }: { brand: ClubBrand }) {
  const labels = CLUB_LABELS[brand.language];
  const { instagram, whatsapp } = brand.socialLinks;
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 px-10 pt-6 pb-2 text-[16px] text-[color-mix(in_srgb,var(--club-muted)_80%,var(--club-ink))] max-[860px]:flex-col max-[860px]:items-start max-[860px]:px-3 max-[860px]:pt-4.5 max-[860px]:pb-1.5">
      <span>{brand.address}</span>
      <div className="flex flex-wrap gap-x-7">
        {instagram && (
          <a href={instagram} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            Instagram
          </a>
        )}
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            {labels.whatsappGroup}
          </a>
        )}
        <a href="https://luhive.com" target="_blank" rel="noopener" className={linkClassName}>
          {[labels.poweredByBefore, "Luhive", labels.poweredByAfter].filter(Boolean).join(" ")}
        </a>
      </div>
    </footer>
  );
}

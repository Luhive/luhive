import { useLocation } from "react-router";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { LANGUAGE_NAMES, toLanguageHref } from "~/modules/club-site/model/club-language";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/shared/components/ui/dropdown-menu";

type ClubLanguageMenuProps = { brand: ClubBrand; className?: string };

/** "AZ", which opens the languages. Nothing on a club site in one language. */
export function ClubLanguageMenu({ brand, className }: ClubLanguageMenuProps) {
  const location = useLocation();
  if (brand.languages.length === 0) return null;

  const isCurrent = (language: ClubLanguage) => language === brand.language;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${CLUB_LABELS[brand.language].language}: ${LANGUAGE_NAMES[brand.language]}`}
        className={className}
      >
        {brand.language.toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-44 rounded-2xl p-1.5">
        {brand.languages.map((language) => (
          <DropdownMenuItem
            key={language}
            asChild
            className="min-h-11 cursor-pointer rounded-xl px-3 text-[16px] font-medium aria-[current]:text-(--club-primary) focus:bg-black/5 focus:text-(--club-ink)"
          >
            {/* A full page load, so every loader and cached answer is in the new language. */}
            <a
              href={toLanguageHref(location, language, brand.homePath)}
              lang={language}
              hrefLang={language}
              aria-current={isCurrent(language) || undefined}
            >
              {LANGUAGE_NAMES[language]}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

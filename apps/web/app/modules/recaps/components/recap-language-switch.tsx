import { Link } from "react-router";
import { RECAP_LABELS, RECAP_LANGUAGE_NAMES } from "~/modules/recaps/model/recap-labels";
import type { RecapLanguage } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type RecapLanguageSwitchProps = {
  language: RecapLanguage;
  /** The languages this page exists in. */
  languages: RecapLanguage[];
  /** The recap to stay on. Without it the links lead to the list. */
  slug?: string;
};

/** Nothing when there is no other language to read. */
export function RecapLanguageSwitch({ language, languages, slug }: RecapLanguageSwitchProps) {
  if (!languages.some((other) => other !== language)) return null;

  return (
    <nav
      aria-label={RECAP_LABELS[language].language}
      className="flex shrink-0 rounded-full bg-muted p-1"
    >
      {languages.map((option) => {
        const isCurrent = option === language;
        return (
          <Link
            key={option}
            to={slug ? Routes.recaps.detail(slug, option) : Routes.recaps.list(option)}
            lang={option}
            hrefLang={option}
            aria-current={isCurrent ? "page" : undefined}
            preventScrollReset
            className={cn(
              "flex h-9 items-center rounded-full px-3.5 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50",
              isCurrent
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {RECAP_LANGUAGE_NAMES[option]}
          </Link>
        );
      })}
    </nav>
  );
}

import { Link } from "react-router";
import { RECAP_LABELS, RECAP_LANGUAGE_NAMES } from "~/modules/recaps/model/recap-labels";
import type { RecapLanguage } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

/** The smile of the Luhive mark. It slides to the language that was chosen. */
function CurrentLanguageSmile() {
  return (
    <svg
      viewBox="0 0 18 7"
      aria-hidden
      style={{ viewTransitionName: "recap-language-smile" }}
      className="absolute inset-x-0 bottom-1 mx-auto h-[7px] w-[18px] text-primary"
    >
      <path
        d="M1.5 1.5C5 6.5 13 6.5 16.5 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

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
    <nav aria-label={RECAP_LABELS[language].language} className="-my-1.5 -mr-2.5 flex shrink-0">
      {languages.map((option) => {
        const isCurrent = option === language;
        return (
          <Link
            key={option}
            to={slug ? Routes.recaps.detail(slug, option) : Routes.recaps.list(option)}
            hrefLang={option}
            title={RECAP_LANGUAGE_NAMES[option]}
            aria-current={isCurrent ? "page" : undefined}
            prefetch="intent"
            preventScrollReset
            viewTransition
            className={cn(
              "relative flex h-11 min-w-11 items-center justify-center rounded-md text-[15px] font-medium outline-none transition-[color,transform] duration-150 ease-out-strong active:scale-[0.96] focus-visible:ring-[3px] focus-visible:ring-ring/50",
              isCurrent ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span aria-hidden>{option.toUpperCase()}</span>
            <span lang={option} className="sr-only">
              {RECAP_LANGUAGE_NAMES[option]}
            </span>
            {isCurrent && <CurrentLanguageSmile />}
          </Link>
        );
      })}
    </nav>
  );
}

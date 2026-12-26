import { Link } from "react-router";
import { BLOG_LABELS, BLOG_LANGUAGE_NAMES } from "~/modules/blog/model/blog-labels";
import type { BlogCategory, BlogLanguage } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

/** The smile of the Luhive mark. It slides to the language that was chosen. */
function CurrentLanguageSmile() {
  return (
    <svg
      viewBox="0 0 18 7"
      aria-hidden
      style={{ viewTransitionName: "blog-language-smile" }}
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

type BlogLanguageSwitchProps = {
  language: BlogLanguage;
  /** The languages this page exists in. */
  languages: BlogLanguage[];
  /** The post to stay on. Without it the links lead to the list. */
  slug?: string;
  /** The category to stay on, on the list. */
  category?: BlogCategory | null;
};

/** Nothing when there is no other language to read. */
export function BlogLanguageSwitch({ language, languages, slug, category }: BlogLanguageSwitchProps) {
  if (!languages.some((other) => other !== language)) return null;

  return (
    <nav aria-label={BLOG_LABELS[language].language} className="-my-1.5 -mr-2.5 flex shrink-0">
      {languages.map((option) => {
        const isCurrent = option === language;
        return (
          <Link
            key={option}
            to={slug ? Routes.blog.detail(slug, option) : Routes.blog.list(option, category)}
            hrefLang={option}
            title={BLOG_LANGUAGE_NAMES[option]}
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
              {BLOG_LANGUAGE_NAMES[option]}
            </span>
            {isCurrent && <CurrentLanguageSmile />}
          </Link>
        );
      })}
    </nav>
  );
}

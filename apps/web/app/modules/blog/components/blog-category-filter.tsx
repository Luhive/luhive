import { Link } from "react-router";
import { stripClassName } from "~/modules/blog/components/blog-strip-class-names";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type { BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

type BlogCategoryFilterProps = Pick<
  BlogListLoaderData,
  "language" | "categories" | "selectedCategory"
>;

/** Links, so a chosen category can be shared. Nothing while there is only one to choose. */
export function BlogCategoryFilter({
  language,
  categories,
  selectedCategory,
}: BlogCategoryFilterProps) {
  if (categories.length < 2) return null;
  const labels = BLOG_LABELS[language];

  return (
    <nav aria-label={labels.category} className={cn(stripClassName, "flex gap-x-6")}>
      {[null, ...categories].map((category) => {
        const isCurrent = category === selectedCategory;
        return (
          <Link
            key={category ?? "all"}
            to={Routes.blog.list(language, category)}
            aria-current={isCurrent ? "page" : undefined}
            prefetch="intent"
            preventScrollReset
            className={cn(
              "flex h-11 shrink-0 items-center rounded-md text-[15px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50",
              isCurrent ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "border-b-2 py-0.5",
                isCurrent ? "border-foreground" : "border-transparent",
              )}
            >
              {category ? labels.categories[category] : labels.allCategories}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

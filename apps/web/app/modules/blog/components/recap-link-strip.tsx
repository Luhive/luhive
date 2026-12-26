import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { BlogImage } from "~/modules/blog/components/blog-image";
import { BLOG_LANGUAGE_NAMES } from "~/modules/blog/model/blog-labels";
import type { BlogListItem } from "~/modules/blog/model/blog.types";
import { Routes } from "~/shared/lib/routing/routes";

/** A small link to a recap for pages in English. It says so when the recap is not. */
export function RecapLinkStrip({ recap }: { recap: BlogListItem }) {
  return (
    <Link
      to={Routes.blog.detail(recap.slug, recap.language)}
      hrefLang={recap.language}
      prefetch="intent"
      className="group flex w-full items-center gap-4 rounded-xl border p-3 outline-none transition-colors hover:border-foreground/20 hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {recap.cover && (
        <BlogImage
          photo={recap.cover}
          isDecorative
          className="size-14 shrink-0 rounded-lg object-cover"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted-foreground">
          Event recap{recap.language !== "en" && ` · ${BLOG_LANGUAGE_NAMES[recap.language]}`}
        </span>
        <span lang={recap.language} className="block font-semibold leading-snug">
          {recap.title}
        </span>
      </span>
      <ArrowRight
        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}

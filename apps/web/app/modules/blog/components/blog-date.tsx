import { splitBlogDate } from "~/modules/blog/model/blog-labels";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";

/** The day large, the rest small: beside it on phones, below it in the margin. */
export function BlogDate({ date, language }: { date: string; language: BlogLanguage }) {
  const { day, monthAndYear } = splitBlogDate(date, language);
  return (
    <time
      dateTime={date}
      className="flex shrink-0 items-baseline gap-2 whitespace-nowrap md:flex-col"
    >
      <span className="text-3xl font-medium leading-none tracking-tight text-foreground tabular-nums md:text-5xl">
        {day}
      </span>{" "}
      <span className="text-sm text-muted-foreground">{monthAndYear}</span>
    </time>
  );
}

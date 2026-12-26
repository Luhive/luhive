import { splitRecapDate } from "~/modules/recaps/model/recap-labels";
import type { RecapLanguage } from "~/modules/recaps/model/recap.types";

/** The day large, the rest small: beside it on phones, below it in the margin. */
export function RecapDate({ date, language }: { date: string; language: RecapLanguage }) {
  const { day, monthAndYear } = splitRecapDate(date, language);
  return (
    <time dateTime={date} className="flex shrink-0 items-baseline gap-2 whitespace-nowrap md:flex-col">
      <span className="text-3xl font-medium leading-none tracking-tight tabular-nums md:text-5xl">
        {day}
      </span>{" "}
      <span className="text-sm text-muted-foreground">{monthAndYear}</span>
    </time>
  );
}

import { Link } from "react-router";
import { sectionClassName } from "~/modules/hub/components/hub-grid-layout";
import { RecapCard } from "~/modules/recaps/components/recap-card";
import type { RecapListItem } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";

const HEADING_ID = "event-recaps-heading";

/** The newest event recaps. Nothing while none are published. */
export function HubRecapsSection({ recaps }: { recaps: RecapListItem[] }) {
  if (recaps.length === 0) return null;

  return (
    <section aria-labelledby={HEADING_ID} className={sectionClassName}>
      <div className="flex w-full items-center justify-between gap-4 leading-none">
        <h2
          id={HEADING_ID}
          className="text-[24px] font-semibold leading-none text-[#111] sm:text-[26px]"
        >
          Event recaps
        </h2>
        <Link
          // The list in the language of the newest recap, so it is never an empty page.
          to={Routes.recaps.list(recaps[0].language)}
          className="-mx-2 -my-1 rounded-full px-2 py-1 text-[16px] font-medium leading-none text-[#888] outline-none transition-colors duration-150 ease-out-strong hover:text-[#111] focus-visible:ring-2 focus-visible:ring-[#111]/15 sm:text-[14px]"
        >
          See all
        </Link>
      </div>
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {recaps.map((recap) => (
          <RecapCard key={recap.slug} recap={recap} headingLevel="h3" />
        ))}
      </div>
    </section>
  );
}

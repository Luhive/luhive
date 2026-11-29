import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Badge } from "~/shared/components/ui/badge";
import { PAGE_PATH } from "~/modules/directory/model/inmerge-2026-content";

/**
 * Shown through the last INMerge day, 1 December 2026, end of day in Baku (UTC+4).
 * Spec: docs/inmerge-2026-directory.md ("Banner link from /hub Nov 28 to Dec 1").
 */
const SHOW_UNTIL = Date.parse("2026-12-02T00:00:00+04:00");

/** Slim strip above the hub sections pointing to the INMerge 2026 people directory. */
export function InmergeDirectoryBanner() {
  if (Date.now() >= SHOW_UNTIL) return null;

  return (
    <Link
      to={PAGE_PATH}
      className="group flex w-full items-center gap-3 rounded-[14px] border border-[#ededed] bg-white px-4 py-3 text-[14px] leading-snug text-[#111] outline-none transition-colors duration-150 ease-standard hover:border-[#dcdcdc] hover:bg-[#fafafa] focus-visible:ring-2 focus-visible:ring-[#111]/15"
    >
      <Badge className="rounded-full">INMerge 2026</Badge>
      <span className="min-w-0 flex-1 text-[#5f616b]">
        <span className="font-medium text-[#111]">Who is at INMerge?</span>{" "}
        Browse the people there and find who to meet.
      </span>
      <ArrowRight
        className="size-4 shrink-0 text-[#8c8e9a] transition-transform duration-150 ease-standard group-hover:translate-x-0.5 group-hover:text-[#111]"
        strokeWidth={1.75}
        aria-hidden
      />
    </Link>
  );
}

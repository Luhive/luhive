import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import { cn } from "~/shared/lib/utils/cn";

type LuhiveCreditProps = { language: ClubLanguage; className?: string };

/** "Powered by Luhive", with the logo, in the footer of every club site. */
export function LuhiveCredit({ language, className }: LuhiveCreditProps) {
  const labels = CLUB_LABELS[language];
  return (
    <a
      href="https://luhive.com"
      target="_blank"
      rel="noopener"
      className={cn("flex items-center gap-2 text-[14px]", className)}
    >
      {labels.poweredByBefore}{" "}
      <img src="/brand/luhive-logo.svg" alt="Luhive" width={94} height={19} className="h-4.5 w-auto" />
      {labels.poweredByAfter && ` ${labels.poweredByAfter}`}
    </a>
  );
}

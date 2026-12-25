import { DeckHallTile } from "~/modules/club-site/components/deck/deck-hall-tile";
import { DeckSectionHeading } from "~/modules/club-site/components/deck/deck-section-heading";
import {
  DeckCalendarPages,
  DeckCertificate,
  DeckEye,
} from "~/modules/club-site/components/deck/deck-stat-drawings";
import { DeckStatTile } from "~/modules/club-site/components/deck/deck-stat-tile";
import deckStatsCss from "~/modules/club-site/components/deck/deck-stats.css?inline";
import { DECK_TONE_COLORS } from "~/modules/club-site/components/deck/deck-tones";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import type { DeckStats as DeckStatsData } from "~/modules/club-site/model/deck.types";
import { formatCount } from "~/modules/club-site/model/deck-stats";
import { cn } from "~/shared/lib/utils/cn";

const SKY_COLORS = { background: "#a9d2f2", text: "#17181a" };

type DeckStatsProps = { stats: DeckStatsData; home: ClubHome; communityName: string };

/** The club in numbers. Each one is drawn from what it counts. */
export function DeckStats({ stats, home, communityName }: DeckStatsProps) {
  const { memberCount, eventCount, eventViewCount, certificateViewCount, certificateCount } = stats;
  const { language } = home;
  const labels = CLUB_LABELS[language];
  const shownCount = [memberCount, eventCount, eventViewCount, certificateViewCount].filter(
    (count) => count !== null,
  ).length;
  // Two narrow tiles need the wide one under them.
  const tileClassName = shownCount === 4 ? "col-span-1" : "col-span-2";

  return (
    <section>
      <style dangerouslySetInnerHTML={{ __html: deckStatsCss }} />
      <DeckSectionHeading
        title={home.content.stats?.title ?? labels.stats}
        text={home.content.stats?.text}
      />
      <div className="grid grid-cols-4 gap-5 max-[860px]:grid-cols-2 max-[860px]:gap-2.5">
        {memberCount !== null && (
          <DeckHallTile
            memberCount={memberCount}
            home={home}
            communityName={communityName}
            className={cn("col-span-2", shownCount > 2 && "min-[860px]:row-span-2")}
          />
        )}
        {eventCount !== null && (
          <DeckStatTile
            count={eventCount}
            label={labels.eventsHeld(eventCount)}
            language={language}
            colors={DECK_TONE_COLORS.accent}
            className={tileClassName}
          >
            <DeckCalendarPages days={stats.eventDays} />
          </DeckStatTile>
        )}
        {eventViewCount !== null && (
          <DeckStatTile
            count={eventViewCount}
            label={labels.eventViews(eventViewCount)}
            language={language}
            colors={SKY_COLORS}
            className={tileClassName}
          >
            <DeckEye />
          </DeckStatTile>
        )}
        {certificateViewCount !== null && (
          <DeckStatTile
            count={certificateViewCount}
            label={labels.certificateViews(certificateViewCount)}
            note={
              certificateCount !== null
                ? `${formatCount(certificateCount, language)} ${labels.certificatesIssued(certificateCount)}`
                : null
            }
            language={language}
            colors={DECK_TONE_COLORS.red}
            className="col-span-2 flex-row-reverse items-end"
          >
            <DeckCertificate />
          </DeckStatTile>
        )}
      </div>
    </section>
  );
}

import type { CSSProperties } from "react";
import { DeckJoinDialog } from "~/modules/club-site/components/deck/deck-join-dialog";
import { DeckNumber } from "~/modules/club-site/components/deck/deck-number";
import { DECK_TONE_COLORS } from "~/modules/club-site/components/deck/deck-tones";
import { useDeckView } from "~/modules/club-site/hooks/use-deck-view";
import { useDeckWave } from "~/modules/club-site/hooks/use-deck-wave";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { buildHall } from "~/modules/club-site/model/deck-hall";
import { formatCount } from "~/modules/club-site/model/deck-stats";
import { cn } from "~/shared/lib/utils/cn";

const VIEW_WIDTH = 200;
const VIEW_HEIGHT = 106;
const SEAT_COLORS = ["#fff", "#a9d2f2", "#ff8a5c", "#8fd0ae"];
/** Room inside the first row, in parts of the tile's width, shared by the characters. */
const NUMBER_WIDTH = 44;
const MAX_NUMBER_SIZE = 15;

const labelClassName =
  "deck-seat-label rounded-full bg-(--club-accent) px-[17px] py-[9px] text-[16px] leading-tight font-medium whitespace-nowrap text-(--club-ink) max-[860px]:px-[13px] max-[860px]:py-[7px] max-[860px]:text-[14px]";

type DeckHallTileProps = {
  memberCount: number;
  home: ClubHome;
  communityName: string;
  className?: string;
};

/** Everybody in the community has a seat in this hall, and one is kept for the visitor. */
export function DeckHallTile({ memberCount, home, communityName, className }: DeckHallTileProps) {
  const { ref, view } = useDeckView<HTMLDivElement>(0.4);
  const { seatsRef, playWave } = useDeckWave();
  const { viewer, language } = home;
  const labels = CLUB_LABELS[language];
  const isInside = Boolean(viewer?.isMember || viewer?.isManager);
  const { blocks, visitorSeat, seatRadius } = buildHall(memberCount, isInside);
  const { background, text } = DECK_TONE_COLORS.green;
  const numberSize = Math.min(
    MAX_NUMBER_SIZE,
    NUMBER_WIDTH / formatCount(memberCount, language).length,
  );
  const labelStyle = {
    left: `${(visitorSeat.x / VIEW_WIDTH) * 100}%`,
    bottom: `calc(${((VIEW_HEIGHT - visitorSeat.y + seatRadius) / VIEW_HEIGHT) * 100}% + 12px)`,
  };

  return (
    <div
      ref={ref}
      data-view={view}
      onPointerEnter={playWave}
      className={cn(
        "deck-stat flex min-w-0 flex-col justify-center rounded-[32px] px-10 pt-24 pb-11 text-center",
        "max-[860px]:rounded-3xl max-[860px]:px-4.5 max-[860px]:pt-18 max-[860px]:pb-8",
        className,
      )}
      style={{ background, color: text }}
    >
      <div className="@container relative mx-auto w-full max-w-[640px]">
        <svg
          ref={seatsRef}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          className="block w-full overflow-visible"
          fill="none"
          strokeLinecap="round"
          strokeWidth={seatRadius * 2}
          aria-hidden
        >
          {blocks.map(({ wedge, tone, seats }) => (
            // A line without length and with round ends is a dot, so one path holds many.
            <path
              key={`${wedge}-${tone}`}
              className="deck-seats"
              data-wedge={wedge}
              d={seats.map(({ x, y }) => `M${x} ${y}h.01`).join("")}
              stroke={SEAT_COLORS[tone]}
              style={{ "--wedge": wedge } as CSSProperties}
            />
          ))}
          <circle
            cx={visitorSeat.x}
            cy={visitorSeat.y}
            r={seatRadius}
            strokeWidth="1"
            strokeDasharray={isInside ? undefined : "2 1.700"}
            style={{ stroke: "var(--club-accent)", fill: isInside ? "var(--club-accent)" : "none" }}
          />
        </svg>
        {isInside ? (
          <span className={labelClassName} style={labelStyle}>
            {labels.yourSeat}
          </span>
        ) : (
          <DeckJoinDialog
            home={home}
            communityName={communityName}
            trigger={
              <button
                type="button"
                className={cn(
                  labelClassName,
                  // Easier to hit with a finger than it looks.
                  "before:absolute before:inset-x-0 before:-inset-y-2",
                  "outline-offset-3 hover:brightness-105 focus-visible:outline-3 focus-visible:outline-white",
                )}
                style={labelStyle}
              >
                {labels.emptySeat}
              </button>
            }
          />
        )}
        <span
          className="absolute inset-x-0 bottom-0 flex justify-center leading-none font-medium tracking-[-0.045em]"
          style={{ fontSize: `${numberSize}cqw` }}
        >
          <DeckNumber count={memberCount} language={language} />
        </span>
      </div>
      <p className="mt-3 text-[20px] font-medium tracking-[-0.01em] text-balance max-[860px]:text-[17px]">
        {labels.membersJoined(memberCount)}
      </p>
    </div>
  );
}

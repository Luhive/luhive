import type { ReactNode } from "react";
import { deckFaceClassName } from "~/modules/club-site/components/deck/deck-card-faces";
import type { DeckDrawing as DeckDrawingName } from "~/modules/club-site/model/club-content";
import { cn } from "~/shared/lib/utils/cn";

const INK = "#17181a";
const YELLOW = "var(--club-accent)";

/** The drawings keep their own colours in every theme, apart from the club's accent. */
const DRAWINGS: Record<DeckDrawingName, { background: string; color: string; art: ReactNode }> = {
  idea: {
    background: YELLOW,
    color: INK,
    art: (
      <g stroke={INK} strokeWidth={2.6}>
        <path d="M25 55c0-6-9-9.500-9-20a18 18 0 0 1 36 0c0 10.500-9 14-9 20z" fill="#fff" />
        <path d="M30.500 54L27 38l3.500 3.500L34 38l3.500 3.500L41 38l-3.500 16" />
        <path d="M27 62h14M30 68.500h8" />
        <path d="M34 6.500v4M10 15l3.500 3M58 15l-3.500 3M4.500 36h4.500M59 36h4.500" />
      </g>
    ),
  },
  team: {
    background: "linear-gradient(#12613f 82%,#fff 82%)",
    color: INK,
    art: (
      <>
        <path d="M46 100V57a14 14 0 0 1 28 0V100z" fill="#a9d2f2" />
        <circle cx="60" cy="30" r="9.5" fill="#a9d2f2" />
        <path d="M2 100V63a14 14 0 0 1 28 0V100z" fill="#ff8a5c" />
        <circle cx="16" cy="36" r="9.5" fill="#ff8a5c" />
        <path d="M24 100V52a14 14 0 0 1 28 0V100z" style={{ fill: YELLOW }} />
        <circle cx="38" cy="25" r="9.5" style={{ fill: YELLOW }} />
        <path d="M0 78h94v22H0z" fill="#fff" />
      </>
    ),
  },
  prototype: {
    background: "#a9d2f2",
    color: INK,
    art: (
      <>
        <rect x="32" y="13" width="54" height="58" rx="6" fill="#fff" stroke={INK} strokeWidth="2.6" />
        <path d="M32 25h54" stroke={INK} strokeWidth="2.6" />
        <circle cx="39" cy="19" r="1.7" fill={INK} />
        <circle cx="45" cy="19" r="1.7" fill={INK} />
        <path d="M41 34h30M41 41h20" stroke={INK} strokeWidth="2.6" />
        <rect x="41" y="49" width="30" height="13" rx="6.5" fill="#d3263a" />
        <path d="M64 54l5 17.500 4-6.500 7.500-1z" fill={INK} stroke="#fff" strokeWidth="2" />
      </>
    ),
  },
  stage: {
    background: "linear-gradient(#d3263a 76%,#17181a 76%)",
    color: "#fff",
    art: (
      <>
        <path d="M56 0h12l20 72H36z" style={{ fill: YELLOW }} />
        <path d="M0 72h94v28H0z" fill={INK} />
        <ellipse cx="62" cy="73" rx="26" ry="5" fill="#fff" />
        <g stroke={INK} strokeWidth={2.6}>
          <path d="M62 42v31M54 73h16" />
          <rect x="56.5" y="24" width="11" height="19" rx="5.5" fill="#fff" />
          <path d="M56.500 34h11" />
        </g>
        <path
          d="M0 0h94v9a9.400 9.400 0 0 1-18.800 0 9.400 9.400 0 0 1-18.800 0 9.400 9.400 0 0 1-18.800 0 9.400 9.400 0 0 1-18.800 0A9.400 9.400 0 0 1 0 9z"
          fill="#96162a"
        />
      </>
    ),
  },
};

type DeckDrawingProps = {
  drawing: DeckDrawingName;
  label: string;
  /** On that side the label stands on the right, where no other card covers it. */
  isOnRight: boolean;
};

/** A drawn card of the last fan. */
export function DeckDrawing({ drawing, label, isOnRight }: DeckDrawingProps) {
  const { background, color, art } = DRAWINGS[drawing];
  return (
    <span className={cn(deckFaceClassName, "relative")} style={{ background, color }}>
      <svg
        viewBox="0 0 94 100"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        {art}
      </svg>
      <span
        className={cn(
          "absolute bottom-[7%] text-[clamp(13px,3.3cqw,27px)] leading-none font-medium tracking-[-0.03em]",
          isOnRight ? "right-[9%]" : "left-[9%]",
        )}
      >
        {label}
      </span>
    </span>
  );
}

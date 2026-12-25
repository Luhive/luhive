import type { CSSProperties } from "react";
import { useDeckGaze } from "~/modules/club-site/hooks/use-deck-gaze";
import type { DeckStats } from "~/modules/club-site/model/deck.types";

const INK = "#17181a";
const RED = "#d3263a";
const PAGE_WIDTH = 62;
const PAGE_STEP = 55;
const PAGE_TURN = 9;

/** Pages torn from a calendar, one for each of the last events. */
export function DeckCalendarPages({ days }: { days: DeckStats["eventDays"] }) {
  const width = PAGE_WIDTH + PAGE_STEP * (days.length - 1) + 24;
  return (
    <svg viewBox={`0 0 ${width} 100`} className="h-[132px] max-w-full self-start max-[860px]:h-[92px]" aria-hidden>
      {days.map(({ day, month }, index) => (
        <g key={index} transform={`translate(${12 + index * PAGE_STEP} 13)`}>
          <g
            className="deck-page"
            style={
              { "--r": (index - (days.length - 1) / 2) * PAGE_TURN, "--order": index } as CSSProperties
            }
          >
            <rect width={PAGE_WIDTH} height="74" rx="9" fill="#fff" stroke={INK} strokeWidth="2.4" />
            <path d={`M0 22V9a9 9 0 0 1 9-9h${PAGE_WIDTH - 18}a9 9 0 0 1 9 9v13z`} fill={RED} stroke={INK} strokeWidth="2.4" />
            <text x={PAGE_WIDTH / 2} y="15.500" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">
              {month}
            </text>
            <text x={PAGE_WIDTH / 2} y="59" textAnchor="middle" fontSize="34" fontWeight="600" letterSpacing="-1.5" fill={INK}>
              {day}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

/** An eye that follows the mouse. */
export function DeckEye() {
  const { eyeRef, irisRef } = useDeckGaze();
  return (
    <svg
      ref={eyeRef}
      viewBox="0 -8 180 120"
      className="h-[132px] max-w-full self-start max-[860px]:h-[92px]"
      fill="none"
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M44 20l-8-12M90 9V-2M136 20l8-12" />
      <g className="deck-eye">
        <path d="M8 60C34 24 62 14 90 14s56 10 82 46c-26 36-54 46-82 46S34 96 8 60z" fill="#fff" />
        <g ref={irisRef} className="deck-iris" stroke="none">
          <circle cx="90" cy="60" r="29" style={{ fill: "var(--club-primary)" }} />
          <circle cx="90" cy="60" r="14.500" fill={INK} />
          <circle cx="98" cy="51" r="5.500" fill="#fff" />
        </g>
      </g>
    </svg>
  );
}

/** A certificate with a seal. */
export function DeckCertificate() {
  return (
    <svg
      viewBox="0 0 176 128"
      className="h-[250px] min-w-0 shrink self-center max-[860px]:h-[158px]"
      fill="none"
      stroke={INK}
      strokeWidth="2.600"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="17" y="14" width="142" height="96" rx="8" fill="#ffb3a7" transform="rotate(6 88 62)" />
      <g className="deck-sheet">
        <rect x="14" y="12" width="142" height="96" rx="8" fill="#fff" />
        <path d="M23 21h124v78H23z" stroke="#c9ccd1" strokeWidth="1.600" />
        <path d="M50 37h70" strokeWidth="5" />
        <path d="M38 53h94M38 64h60M38 88h34" stroke="#9a9da4" />
      </g>
      <g className="deck-seal">
        <path d="M112 90l-7 28 15-7 15 7-7-28" fill={INK} />
        <path
          d="M120 58l6.500 5.200 8.200-1.200 3 7.800 7.800 3-1.200 8.200 5.200 6.500-5.200 6.500 1.200 8.200-7.800 3-3 7.800-8.200-1.200-6.500 5.200-6.500-5.200-8.200 1.200-3-7.800-7.800-3 1.200-8.200-5.200-6.500 5.200-6.500-1.200-8.200 7.800-3 3-7.800 8.200 1.200z"
          transform="translate(0 -5)"
          style={{ fill: "var(--club-accent)" }}
        />
        <path d="M111 82.500l6.500 6.500 12-13" strokeWidth="4" />
      </g>
    </svg>
  );
}

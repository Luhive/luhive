import { cn } from "~/shared/lib/utils/cn";

/** Leans a flat drawing onto the front of the calendar, which turns away to the right. */
const FRONT = "matrix(0.92 -0.2 0 1 0 0)";
/** The front again and again, each a step further back, makes the thickness. */
const THICKNESS = Array.from({ length: 12 }, (_, index) => 12 - index);

const COLUMNS = [14, 48, 82];
const ROWS = [47, 82];
/** Covers the last day of the first row. */
const EVENT_DAY = { x: 75, y: 40 };

const HEADER = "M0 31V14A14 14 0 0 1 14 0H106A14 14 0 0 1 120 14V31Z";

const MOTION = `
  @media (prefers-reduced-motion: no-preference) {
    .event-calendar-float { animation: event-calendar-float 5s ease-in-out infinite; }
    .event-calendar-day { animation: event-calendar-day 5s cubic-bezier(0.77, 0, 0.175, 1) infinite; }
  }
  @keyframes event-calendar-float { 0%, 100% { transform: none; } 50% { transform: translateY(-3px); } }
  @keyframes event-calendar-day { 0%, 30%, 100% { transform: none; } 50%, 80% { transform: translate(5px, 4px); } }
`;

/** A small calendar with one day that stands out, with the smile of the Luhive mark. A decoration. */
export function EventCalendar({ className }: { className?: string }) {
  return (
    <svg viewBox="-14 -42 134 172" fill="none" aria-hidden className={cn("shrink-0", className)}>
      <style>{MOTION}</style>
      <g className="event-calendar-float">
        {THICKNESS.map((step) => (
          <g key={step} transform={`translate(${-step} ${-step / 2}) ${FRONT}`}>
            <rect width="120" height="125" rx="14" fill="#F0CDB8" />
            <path d={HEADER} fill="#D44F10" />
          </g>
        ))}

        <g transform={FRONT}>
          <rect width="120" height="125" rx="14" fill="#FFF6F0" />
          <path d={HEADER} fill="#FF6D23" />
          <path d="M32 -8V13M88 -8V13" stroke="#2B2637" strokeWidth="9" strokeLinecap="round" />

          {ROWS.flatMap((y) =>
            COLUMNS.map((x) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="24" height="24" rx="7" fill="#F8DCCB" />
            )),
          )}

          <g transform={`translate(${EVENT_DAY.x} ${EVENT_DAY.y})`}>
            <rect width="38" height="38" rx="11" fill="#E9B79B" />
            <g className="event-calendar-day">
              <rect width="38" height="38" rx="11" fill="#D44F10" />
              <rect x="3" y="2.5" width="38" height="38" rx="11" fill="#FF6D23" />
              <path
                d="M13 19C17 27 27 27 31 19"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Drawn in a box 200 wide. The hall is a half circle around the middle of its lower edge. */
const CENTER_X = 100;
const CENTER_Y = 100;
const FIRST_ROW_RADIUS = 46;
const LAST_ROW_RADIUS = 94;
const MIN_ROWS = 3;
const MAX_ROWS = 8;
const MAX_SEAT_RADIUS = 4.6;
/** Eight rows hold a little more than this. A larger community gets a full hall. */
export const MAX_HALL_SEATS = 240;
export const HALL_WEDGES = 14;
export const HALL_TONES = 4;

export type HallSeat = { x: number; y: number };
/** Seats that look the same and move together. */
export type HallBlock = { wedge: number; tone: number; seats: HallSeat[] };
export type Hall = { blocks: HallBlock[]; visitorSeat: HallSeat; seatRadius: number };

const round = (value: number) => Math.round(value * 10) / 10;

function layOutRows(rowCount: number) {
  const gap = (LAST_ROW_RADIUS - FIRST_ROW_RADIUS) / (rowCount - 1);
  const rows = Array.from({ length: rowCount }, (_, index) => {
    const radius = FIRST_ROW_RADIUS + index * gap;
    return { radius, capacity: Math.floor((Math.PI * radius) / gap) + 1 };
  });
  return { gap, rows, capacity: rows.reduce((sum, row) => sum + row.capacity, 0) };
}

/** Fills all rows evenly. The rows that lose most by rounding down get the seats left over. */
function shareSeats(seatCount: number, { rows, capacity }: ReturnType<typeof layOutRows>) {
  const shares = rows.map((row) => (seatCount * row.capacity) / capacity);
  const counts = shares.map(Math.floor);
  const left = seatCount - counts.reduce((sum, count) => sum + count, 0);
  shares
    .map((share, index) => ({ index, rest: share - counts[index] }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, left)
    .forEach(({ index }) => counts[index]++);
  return counts;
}

/**
 * A hall with one seat for every member and one for the visitor, in the middle of the last
 * row. A member finds their own seat there, so no seat is added for them.
 */
export function buildHall(memberCount: number, isMember: boolean): Hall {
  const seatCount = Math.min(memberCount, MAX_HALL_SEATS) + (isMember ? 0 : 1);
  let layout = layOutRows(MIN_ROWS);
  for (let rows = MIN_ROWS + 1; rows <= MAX_ROWS && layout.capacity < seatCount; rows++) {
    layout = layOutRows(rows);
  }

  const seats = shareSeats(seatCount, layout).flatMap((count, row) =>
    Array.from({ length: count }, (_, index) => {
      const turn = count === 1 ? 0.5 : index / (count - 1);
      const { radius } = layout.rows[row];
      return {
        x: round(CENTER_X - Math.cos(turn * Math.PI) * radius),
        y: round(CENTER_Y - Math.sin(turn * Math.PI) * radius),
        wedge: Math.min(Math.floor(turn * HALL_WEDGES), HALL_WEDGES - 1),
        // Mixes the colours without a visible pattern, and the same way everywhere.
        tone: (index * index + index * 3 + row * 5) % 7 % HALL_TONES,
      };
    }),
  );
  const visitorSeat = seats.reduce((best, seat) =>
    seat.y < best.y || (seat.y === best.y && seat.x < best.x) ? seat : best,
  );

  const blocks = new Map<string, HallBlock>();
  for (const { x, y, wedge, tone } of seats.filter((seat) => seat !== visitorSeat)) {
    const key = `${wedge}-${tone}`;
    const block = blocks.get(key) ?? { wedge, tone, seats: [] };
    block.seats.push({ x, y });
    blocks.set(key, block);
  }
  return {
    blocks: [...blocks.values()],
    visitorSeat: { x: visitorSeat.x, y: visitorSeat.y },
    seatRadius: round(Math.min(layout.gap * 0.37, MAX_SEAT_RADIUS)),
  };
}

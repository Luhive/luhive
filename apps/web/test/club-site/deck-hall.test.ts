import { describe, expect, it } from "vitest";
import {
  buildHall,
  HALL_TONES,
  HALL_WEDGES,
  type HallSeat,
  MAX_HALL_SEATS,
} from "~/modules/club-site/model/deck-hall";

const listSeats = (hall: ReturnType<typeof buildHall>) => hall.blocks.flatMap(({ seats }) => seats);
const distance = (a: HallSeat, b: HallSeat) => Math.hypot(a.x - b.x, a.y - b.y);

describe("buildHall", () => {
  it.each([1, 2, 3, 27, 160, 239, 240])("has a seat for each of %i members and one more", (count) => {
    expect(listSeats(buildHall(count, false))).toHaveLength(count);
  });

  it("counts a member's own seat instead of adding one", () => {
    expect(listSeats(buildHall(160, true))).toHaveLength(159);
  });

  it("fills up and stops growing", () => {
    expect(listSeats(buildHall(12_480, false))).toHaveLength(MAX_HALL_SEATS);
  });

  it.each([1, 2, 5, 12, 27, 60, 160, 200, 240])("keeps %i seats apart and inside", (count) => {
    const hall = buildHall(count, false);
    const seats = [...listSeats(hall), hall.visitorSeat];
    for (const [index, seat] of seats.entries()) {
      expect(seat.x - hall.seatRadius).toBeGreaterThanOrEqual(0);
      expect(seat.x + hall.seatRadius).toBeLessThanOrEqual(200);
      expect(seat.y + hall.seatRadius).toBeLessThanOrEqual(106);
      for (const other of seats.slice(index + 1)) {
        expect(distance(seat, other)).toBeGreaterThan(hall.seatRadius * 2);
      }
    }
  });

  it.each([1, 27, 160, 240])("puts the visitor in the middle of the last row of %i", (count) => {
    const { visitorSeat } = buildHall(count, false);
    expect(visitorSeat.y).toBeLessThan(10);
    expect(Math.abs(visitorSeat.x - 100)).toBeLessThan(20);
  });

  it("uses only known wedges and colours", () => {
    for (const { wedge, tone } of buildHall(160, false).blocks) {
      expect(wedge).toBeLessThan(HALL_WEDGES);
      expect(tone).toBeLessThan(HALL_TONES);
    }
  });
});

import { describe, expect, it } from "vitest";
import {
  getClubGalleryLayout,
  type ClubGalleryTileSpan,
} from "~/modules/club-site/model/club-gallery-layout";

/** Places tiles as CSS grid auto flow does and returns the filled cells, row by row. */
function placeTiles(spans: ClubGalleryTileSpan[], columnCount: number) {
  const grid: boolean[][] = [];
  let row = 0;
  let column = 0;
  const fits = ({ columns, rows }: ClubGalleryTileSpan) =>
    column + columns <= columnCount &&
    Array.from({ length: rows }).every((_, down) =>
      Array.from({ length: columns }).every((_, across) => !grid[row + down]?.[column + across]),
    );

  for (const span of spans) {
    while (!fits(span)) {
      column += 1;
      if (column >= columnCount) {
        column = 0;
        row += 1;
      }
    }
    for (let down = 0; down < span.rows; down++) {
      grid[row + down] ??= Array<boolean>(columnCount).fill(false);
      grid[row + down].fill(true, column, column + span.columns);
    }
    column += span.columns;
  }
  return grid;
}

const counts = Array.from({ length: 24 }, (_, index) => index + 1);

describe("getClubGalleryLayout", () => {
  it("has no tiles without photos", () => {
    expect(getClubGalleryLayout(0)).toEqual([]);
  });

  it.each(counts)("fills complete rows with %i photos", (count) => {
    const layout = getClubGalleryLayout(count);
    const desktop = layout.map((tile) => tile.desktop);
    const phone = layout.map((tile) => tile.phone);

    expect(layout).toHaveLength(count);
    expect(placeTiles(desktop, 4).flat()).not.toContain(false);
    expect(placeTiles(phone, 2).flat()).not.toContain(false);
  });

  it("matches the prototype with 8 photos", () => {
    const spans = (device: "desktop" | "phone") =>
      getClubGalleryLayout(8).map((tile) => `${tile[device].columns}x${tile[device].rows}`);

    expect(spans("desktop")).toEqual(["2x2", "1x1", "1x2", "1x1", "1x1", "1x1", "1x1", "1x1"]);
    expect(spans("phone")).toEqual(["2x2", "1x1", "1x2", "1x1", "1x1", "1x1", "1x1", "1x1"]);
  });
});

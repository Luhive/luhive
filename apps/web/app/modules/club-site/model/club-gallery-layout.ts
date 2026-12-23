export type ClubGalleryTileSpan = { columns: 1 | 2 | 4; rows: 1 | 2 };

export type ClubGalleryTile = { desktop: ClubGalleryTileSpan; phone: ClubGalleryTileSpan };

const single: ClubGalleryTileSpan = { columns: 1, rows: 1 };
const wide: ClubGalleryTileSpan = { columns: 2, rows: 1 };
const tall: ClubGalleryTileSpan = { columns: 1, rows: 2 };
const large: ClubGalleryTileSpan = { columns: 2, rows: 2 };
const banner: ClubGalleryTileSpan = { columns: 4, rows: 2 };

const rowOfFour = [single, single, single, single];
const rowOfThree = [wide, single, single];
const rowOfTwo = [wide, wide];

/** Rows of four under the top block, ending so that no photo is left alone on a row. */
function getTrailingRows(count: number): ClubGalleryTileSpan[] {
  if (count <= 0) return [];
  if (count === 2) return rowOfTwo;
  if (count === 3) return rowOfThree;
  if (count === 5) return [...rowOfThree, ...rowOfTwo];
  return [...rowOfFour, ...getTrailingRows(count - 4)];
}

function getDesktopSpans(count: number): ClubGalleryTileSpan[] {
  if (count === 1) return [banner];
  if (count === 2) return [large, large];
  if (count === 3) return [large, tall, tall];
  if (count === 5) return [large, ...rowOfFour];
  return [large, single, tall, single, ...getTrailingRows(count - 4)];
}

/** On two columns, an odd number of photos after the first needs one tall tile to close the grid. */
function getPhoneSpans(count: number): ClubGalleryTileSpan[] {
  if (count === 2) return [large, wide];
  const hasTallTile = (count - 1) % 2 === 1;
  return Array.from({ length: count }, (_, position) => {
    if (position === 0) return large;
    return position === 2 && hasTallTile ? tall : single;
  });
}

/** One tile per photo, in photo order, filling complete rows on the 4 and 2 column grids. */
export function getClubGalleryLayout(count: number): ClubGalleryTile[] {
  if (count <= 0) return [];
  const phoneSpans = getPhoneSpans(count);
  return getDesktopSpans(count).map((desktop, position) => ({
    desktop,
    phone: phoneSpans[position],
  }));
}

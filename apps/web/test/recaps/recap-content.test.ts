import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listVisibleRecaps } from "~/modules/recaps/data/recap-repo.server";

const PHOTOS_DIR = new URL("../../public/recap-photos/", import.meta.url);
const MAX_PHOTO_BYTES = 500 * 1024;
const MIN_COVER_WIDTH = 1200;

/** Reads the size of a JPEG, and whether it still carries camera data such as the location. */
function readJpeg(file: Buffer) {
  if (file.readUInt16BE(0) !== 0xffd8) throw new Error("Not a JPEG file");
  let hasCameraData = false;
  let offset = 2;
  while (offset < file.length) {
    const marker = file[offset + 1];
    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) {
      return {
        height: file.readUInt16BE(offset + 5),
        width: file.readUInt16BE(offset + 7),
        hasCameraData,
      };
    }
    if (marker === 0xe1) hasCameraData = true;
    offset += 2 + file.readUInt16BE(offset + 2);
  }
  throw new Error("No size in this JPEG file");
}

// Reading the recaps also checks every content file: an invalid one throws here.
const recaps = listVisibleRecaps();

describe.each(recaps)("recap $slug", (recap) => {
  const directory = new URL(`${recap.slug}/`, PHOTOS_DIR);

  it.each([recap.cover, ...recap.photos])("has a web-ready photo $file", (photo) => {
    const url = new URL(photo.file, directory);
    expect(existsSync(url), `public/recap-photos/${recap.slug}/${photo.file} is missing`).toBe(true);
    expect(statSync(url).size, "at most 500 KB").toBeLessThanOrEqual(MAX_PHOTO_BYTES);

    const { width, height, hasCameraData } = readJpeg(readFileSync(url));
    expect({ width: photo.width, height: photo.height }).toEqual({ width, height });
    expect(hasCameraData, "export it without metadata, which can hold the location").toBe(false);
  });

  it("has a wide cover, for share previews", () => {
    expect(recap.cover.width).toBeGreaterThanOrEqual(MIN_COVER_WIDTH);
    expect(recap.cover.width).toBeGreaterThan(recap.cover.height);
  });

  it("publishes no photo that it does not use", () => {
    const used = [recap.cover, ...recap.photos].map(({ file }) => file);
    expect(readdirSync(directory).filter((name) => name !== ".DS_Store").sort()).toEqual(
      [...new Set(used)].sort(),
    );
  });
});

it("keeps the sample a draft", () => {
  expect(recaps.find(({ slug }) => slug === "sample-recap")?.status).toBe("draft");
});

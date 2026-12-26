import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename } from "node:path";
import { describe, expect, it } from "vitest";
import { listVisiblePosts } from "~/modules/blog/data/blog-repo.server";

const PHOTOS_DIR = new URL("../../public/blog-photos/", import.meta.url);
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

// Reading the posts also checks every content file: an invalid one throws here.
const posts = listVisiblePosts();

function listPhotos({ cover, photos }: (typeof posts)[number]) {
  return cover ? [cover, ...photos] : photos;
}

describe.each(posts.filter((post) => listPhotos(post).length > 0))("post $slug", (post) => {
  const directory = new URL(`${post.slug}/`, PHOTOS_DIR);

  it.each(listPhotos(post))("has a web-ready photo $file", (photo) => {
    const url = new URL(photo.file, directory);
    expect(existsSync(url), `public/blog-photos/${post.slug}/${photo.file} is missing`).toBe(true);
    expect(statSync(url).size, "at most 500 KB").toBeLessThanOrEqual(MAX_PHOTO_BYTES);

    const { width, height, hasCameraData } = readJpeg(readFileSync(url));
    expect({ width: photo.width, height: photo.height }).toEqual({ width, height });
    expect(hasCameraData, "export it without metadata, which can hold the location").toBe(false);
  });

  it("has a wide cover, for share previews", () => {
    expect(post.cover?.width).toBeGreaterThanOrEqual(MIN_COVER_WIDTH);
    expect(post.cover?.width).toBeGreaterThan(post.cover?.height ?? 0);
  });
});

it("publishes no photo that no post uses", () => {
  const used = posts.flatMap((post) => listPhotos(post).map(({ file }) => `${post.slug}/${file}`));
  const files = readdirSync(PHOTOS_DIR, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
    .map((entry) => `${basename(entry.parentPath)}/${entry.name}`);
  expect(files.sort()).toEqual([...new Set(used)].sort());
});

it.each(["sample-recap", "sample-guide"])("keeps %s a draft", (sampleSlug) => {
  expect(posts.find(({ slug }) => slug === sampleSlug)?.status).toBe("draft");
});

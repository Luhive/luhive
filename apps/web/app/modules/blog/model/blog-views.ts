import { BLOG_LANGUAGES } from "~/modules/blog/model/blog-schema";
import type {
  BlogArticle,
  BlogLanguage,
  BlogListItem,
  BlogPhoto,
  BlogPost,
} from "~/modules/blog/model/blog.types";

// Not `/blog/`: the server answers a request for a public folder itself, before the page.
const PHOTOS_BASE = "/blog-photos";

function toPhoto(slug: string, photo: BlogPost["cover"], language: BlogLanguage): BlogPhoto {
  return {
    src: `${PHOTOS_BASE}/${slug}/${photo.file}`,
    width: photo.width,
    height: photo.height,
    alt: photo.alt[language] ?? "",
    caption: photo.caption?.[language] ?? null,
  };
}

export function listPostLanguages(post: Pick<BlogPost, "text">): BlogLanguage[] {
  return BLOG_LANGUAGES.filter((language) => post.text[language]);
}

/** Null when there is no text in this language. */
export function toBlogListItem(post: BlogPost, language: BlogLanguage): BlogListItem | null {
  const text = post.text[language];
  if (!text) return null;
  return {
    slug: post.slug,
    language,
    isDraft: post.status === "draft",
    title: text.title,
    shortSummary: text.shortSummary,
    eventDate: post.eventDate,
    lastModifiedOn: post.updatedOn ?? post.publishedOn ?? null,
    community: post.community,
    cover: toPhoto(post.slug, post.cover, language),
    photos: post.photos.map((photo) => toPhoto(post.slug, photo, language)),
  };
}

/** Null when there is no text in this language. */
export function toBlogArticle(post: BlogPost, language: BlogLanguage): BlogArticle | null {
  const text = post.text[language];
  const item = toBlogListItem(post, language);
  if (!text || !item) return null;
  return {
    ...item,
    languages: listPostLanguages(post),
    publishedOn: post.publishedOn ?? null,
    author: post.author,
    eventSlug: post.eventSlug ?? null,
    eventName: post.eventName ?? null,
    searchDescription: text.searchDescription ?? text.shortSummary,
    summary: text.summary,
    place: text.place,
    speakers: text.speakers,
    takeaways: text.takeaways,
    body: text.body ?? null,
    fromTheRoom: text.fromTheRoom ?? null,
    aboutEvent: text.aboutEvent ?? null,
  };
}

/** The newest event first. */
export function sortPosts(posts: BlogPost[]) {
  return [...posts].sort(
    (a, b) =>
      b.eventDate.localeCompare(a.eventDate) ||
      (b.publishedOn ?? "").localeCompare(a.publishedOn ?? "") ||
      a.slug.localeCompare(b.slug),
  );
}

export function listBlogItems(posts: BlogPost[], language: BlogLanguage): BlogListItem[] {
  return posts.flatMap((post) => toBlogListItem(post, language) ?? []);
}

/** The covers of the newest posts, then their other photos while there are too few covers. */
export function pickLatestPhotos(posts: BlogListItem[], count: number): BlogPhoto[] {
  return [...posts.map(({ cover }) => cover), ...posts.flatMap(({ photos }) => photos)].slice(0, count);
}

/** One link per post for pages in English: the English text, or else the one there is. */
export function listPostLinks(posts: BlogPost[]): BlogListItem[] {
  return posts.flatMap((post) => toBlogListItem(post, listPostLanguages(post)[0]) ?? []);
}

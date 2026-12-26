import { BLOG_CATEGORIES, BLOG_LANGUAGES } from "~/modules/blog/model/blog-schema";
import type {
  BlogArticle,
  BlogCategory,
  BlogLanguage,
  BlogListItem,
  BlogPhoto,
  BlogPost,
} from "~/modules/blog/model/blog.types";

// Not `/blog/`: the server answers a request for a public folder itself, before the page.
const PHOTOS_BASE = "/blog-photos";

function toPhoto(
  slug: string,
  photo: BlogPost["photos"][number],
  language: BlogLanguage,
): BlogPhoto {
  return {
    src: `${PHOTOS_BASE}/${slug}/${photo.file}`,
    width: photo.width,
    height: photo.height,
    alt: photo.alt[language] ?? "",
    caption: photo.caption?.[language] ?? null,
  };
}

function getPostDate(post: BlogPost) {
  return post.category === "recap" ? post.eventDate : post.publishedOn;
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
    category: post.category,
    isDraft: post.status === "draft",
    title: text.title,
    shortSummary: text.shortSummary,
    date: getPostDate(post),
    community: post.community ?? null,
    cover: post.cover ? toPhoto(post.slug, post.cover, language) : null,
    photos: post.photos.map((photo) => toPhoto(post.slug, photo, language)),
  };
}

/** Null when there is no text in this language. */
export function toBlogArticle(post: BlogPost, language: BlogLanguage): BlogArticle | null {
  const text = post.text[language];
  const item = toBlogListItem(post, language);
  if (!text || !item) return null;
  const recapText = post.category === "recap" ? post.text[language] : undefined;
  return {
    ...item,
    languages: listPostLanguages(post),
    publishedOn: post.publishedOn ?? null,
    lastModifiedOn: post.updatedOn ?? post.publishedOn ?? null,
    author: post.author,
    summary: text.summary ?? text.shortSummary,
    takeaways: text.takeaways,
    body: text.body ?? null,
    eventSlug: (post.category === "recap" && post.eventSlug) || null,
    place: recapText?.place ?? null,
    speakers: recapText?.speakers ?? [],
    fromTheRoom: recapText?.fromTheRoom ?? null,
  };
}

/** By the date a reader sees, the newest first. */
export function sortPosts(posts: BlogPost[]) {
  return [...posts].sort(
    (a, b) =>
      getPostDate(b).localeCompare(getPostDate(a)) ||
      (b.publishedOn ?? "").localeCompare(a.publishedOn ?? "") ||
      a.slug.localeCompare(b.slug),
  );
}

export function listBlogItems(posts: BlogPost[], language: BlogLanguage): BlogListItem[] {
  return posts.flatMap((post) => toBlogListItem(post, language) ?? []);
}

/** The categories that have a post, in the order of the filter. */
export function listUsedCategories(items: Pick<BlogListItem, "category">[]): BlogCategory[] {
  return BLOG_CATEGORIES.filter((category) => items.some((item) => item.category === category));
}

/** One link per post for pages in English: the English text, or else the one there is. */
export function listPostLinks(posts: BlogPost[]): BlogListItem[] {
  return posts.flatMap((post) => toBlogListItem(post, listPostLanguages(post)[0]) ?? []);
}

import type { z } from "zod";
import type {
  BLOG_CATEGORIES,
  BLOG_LANGUAGES,
  blogPostSchema,
} from "~/modules/blog/model/blog-schema";

export type BlogLanguage = (typeof BLOG_LANGUAGES)[number];

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

/** A post file with all its languages. */
export type BlogPost = z.output<typeof blogPostSchema> & { slug: string };

export type BlogPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
};

/** A post in a list, in one language. */
export type BlogListItem = {
  slug: string;
  language: BlogLanguage;
  category: BlogCategory;
  isDraft: boolean;
  title: string;
  shortSummary: string;
  /** The day of the event for a recap, the day of publishing for the others. */
  date: string;
  community: { slug: string; name: string } | null;
  cover: BlogPhoto | null;
  /** The photos after the cover. */
  photos: BlogPhoto[];
};

/** A whole post in one language. */
export type BlogArticle = BlogListItem & {
  /** Every language this post can be read in, its own included. */
  languages: BlogLanguage[];
  publishedOn: string | null;
  lastModifiedOn: string | null;
  author: string;
  summary: string;
  takeaways: string[];
  body: string | null;
  /** Only a recap has the rest. */
  eventSlug: string | null;
  place: string | null;
  speakers: { name: string; role?: string }[];
  fromTheRoom: string | null;
};

export type BlogListLoaderData = {
  language: BlogLanguage;
  /** Every language that has a list to show, the current one included. */
  languages: BlogLanguage[];
  /** The categories that have a post in this language. */
  categories: BlogCategory[];
  /** Null shows every post. */
  selectedCategory: BlogCategory | null;
  posts: BlogListItem[];
};

export type BlogNextEvent = { slug: string; title: string };

export type BlogDetailLoaderData = {
  post: BlogArticle;
  /** Streams in. Null when the community has nothing planned, or the post has no community. */
  nextEvent: Promise<BlogNextEvent | null>;
};

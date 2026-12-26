import type { z } from "zod";
import type { BLOG_LANGUAGES, blogPostSchema } from "~/modules/blog/model/blog-schema";

export type BlogLanguage = (typeof BLOG_LANGUAGES)[number];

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
  isDraft: boolean;
  title: string;
  shortSummary: string;
  eventDate: string;
  lastModifiedOn: string | null;
  community: { slug: string; name: string };
  cover: BlogPhoto;
  /** The photos after the cover. */
  photos: BlogPhoto[];
};

/** A whole post in one language. */
export type BlogArticle = BlogListItem & {
  /** Every language this post can be read in, its own included. */
  languages: BlogLanguage[];
  publishedOn: string | null;
  author: string;
  eventSlug: string | null;
  eventName: string | null;
  /** What search results and share previews say. */
  searchDescription: string;
  summary: string;
  place: string;
  speakers: { name: string; role?: string; linkedin?: string }[];
  takeaways: string[];
  body: string | null;
  fromTheRoom: string | null;
  aboutEvent: string | null;
};

/** Logo addresses by community slug. A community without a logo is not in it. */
export type BlogCommunityLogos = Record<string, string>;

export type BlogListLoaderData = {
  language: BlogLanguage;
  /** Every language that has a list to show, the current one included. */
  languages: BlogLanguage[];
  posts: BlogListItem[];
  /** Streams in. Empty when the logos cannot be read. */
  communityLogos: Promise<BlogCommunityLogos>;
  isNewsletterOpen: boolean;
};

export type BlogNextEvent = { slug: string; title: string };

export type BlogDetailLoaderData = {
  post: BlogArticle;
  /** Streams in. Empty when the logo cannot be read. */
  communityLogos: Promise<BlogCommunityLogos>;
  /** Streams in. Null when the community has nothing planned. */
  nextEvent: Promise<BlogNextEvent | null>;
};

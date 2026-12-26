import { BLOG_SLUG_PATTERN, blogPostSchema } from "~/modules/blog/model/blog-schema";
import { sortPosts } from "~/modules/blog/model/blog-views";
import type { BlogPost } from "~/modules/blog/model/blog.types";

const contentFiles = import.meta.glob<{ default: unknown }>("../content/*.ts", { eager: true });

function readPost(filePath: string, content: unknown): BlogPost[] {
  const slug = filePath.replace(/^.*\/|\.ts$/g, "");
  const { success, data, error } = blogPostSchema.safeParse(content);
  if (success && BLOG_SLUG_PATTERN.test(slug)) return [{ slug, ...data }];

  const problems = error?.issues.map(({ path, message }) => `${path.join(".")}: ${message}`) ?? [
    "the file name may have only small Latin letters, digits and hyphens",
  ];
  const message = `Blog post ${slug} is not valid. ${problems.join("; ")}`;
  if (import.meta.env.DEV) throw new Error(message);
  // The tests stop this before a release. If it still happens, only this post is missing.
  console.error(message);
  return [];
}

const allPosts = sortPosts(
  Object.entries(contentFiles).flatMap(([filePath, file]) => readPost(filePath, file.default)),
);
const publishedPosts = allPosts.filter(({ status }) => status === "published");

/** Newest first. Drafts are in it in local development only, never in a production build. */
export function listVisiblePosts(): BlogPost[] {
  return import.meta.env.DEV ? allPosts : publishedPosts;
}

/** Newest first, without drafts everywhere. For search engines. */
export function listPublishedPosts(): BlogPost[] {
  return publishedPosts;
}

export function findVisiblePost(slug: string): BlogPost | null {
  return listVisiblePosts().find((post) => post.slug === slug) ?? null;
}

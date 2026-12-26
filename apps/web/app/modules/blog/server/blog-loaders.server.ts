import type { LoaderFunctionArgs } from "react-router";
import { findNextCommunityEvent } from "~/modules/blog/data/blog-next-event-repo.server";
import { findVisiblePost, listVisiblePosts } from "~/modules/blog/data/blog-repo.server";
import { BLOG_LANGUAGES } from "~/modules/blog/model/blog-schema";
import { listBlogItems, listUsedCategories, toBlogArticle } from "~/modules/blog/model/blog-views";
import type {
  BlogDetailLoaderData,
  BlogLanguage,
  BlogListLoaderData,
} from "~/modules/blog/model/blog.types";
import { BLOG_CATEGORY_PARAM } from "~/shared/lib/routing/routes";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

export function loadBlogList(
  { request }: LoaderFunctionArgs,
  language: BlogLanguage,
): BlogListLoaderData {
  const visiblePosts = listVisiblePosts();
  const items = listBlogItems(visiblePosts, language);
  const categories = listUsedCategories(items);
  const requested = new URL(request.url).searchParams.get(BLOG_CATEGORY_PARAM);
  // An address with a category that has nothing to show leads to every post.
  const selectedCategory = categories.find((category) => category === requested) ?? null;
  return {
    language,
    languages: BLOG_LANGUAGES.filter((candidate) =>
      visiblePosts.some(({ text }) => text[candidate]),
    ),
    categories,
    selectedCategory,
    posts: selectedCategory
      ? items.filter(({ category }) => category === selectedCategory)
      : items,
  };
}

/** 404 also for a post that is not written in this language. */
export function loadBlogPost(
  { params, context }: LoaderFunctionArgs,
  language: BlogLanguage,
): BlogDetailLoaderData {
  const found = findVisiblePost(params.postSlug ?? "");
  const post = found && toBlogArticle(found, language);
  if (!post) throw new Response("Post not found", { status: 404 });

  const { supabase } = context.get(requestSupabaseContext);
  return {
    post,
    nextEvent: post.community
      ? findNextCommunityEvent(supabase, post.community.slug)
      : Promise.resolve(null),
  };
}

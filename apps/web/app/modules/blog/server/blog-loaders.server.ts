import type { LoaderFunctionArgs } from "react-router";
import { findCommunityLogos } from "~/modules/blog/data/blog-community-logos-repo.server";
import { findNextCommunityEvent } from "~/modules/blog/data/blog-next-event-repo.server";
import { findVisiblePost, listVisiblePosts } from "~/modules/blog/data/blog-repo.server";
import { BLOG_LANGUAGES } from "~/modules/blog/model/blog-schema";
import { listBlogItems, toBlogArticle } from "~/modules/blog/model/blog-views";
import type {
  BlogDetailLoaderData,
  BlogLanguage,
  BlogListLoaderData,
} from "~/modules/blog/model/blog.types";
import { isNewsletterOpen } from "~/modules/newsletter/server/newsletter-switch.server";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

export function loadBlogList(
  { context }: LoaderFunctionArgs,
  language: BlogLanguage,
): BlogListLoaderData {
  const posts = listVisiblePosts();
  const items = listBlogItems(posts, language);
  const { supabase } = context.get(requestSupabaseContext);
  return {
    language,
    languages: BLOG_LANGUAGES.filter((candidate) => posts.some(({ text }) => text[candidate])),
    posts: items,
    communityLogos: findCommunityLogos(
      supabase,
      items.map(({ community }) => community.slug),
    ),
    isNewsletterOpen: isNewsletterOpen(),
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
    communityLogos: findCommunityLogos(supabase, [post.community.slug]),
    nextEvent: findNextCommunityEvent(supabase, post.community.slug),
  };
}

import type { LoaderFunctionArgs } from "react-router";
import { findVisiblePost, listPublishedPosts } from "~/modules/blog/data/blog-repo.server";
import { buildBlogFeed } from "~/modules/blog/model/blog-feed";
import { buildBlogPostMarkdown, buildLlmsTxt } from "~/modules/blog/model/blog-markdown";
import { toBlogUrl } from "~/modules/blog/model/blog-seo";
import { toBlogArticle } from "~/modules/blog/model/blog-views";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";

function respondWith(body: string, contentType: string, headers: Record<string, string> = {}) {
  return new Response(body, {
    headers: {
      "Content-Type": `${contentType}; charset=utf-8`,
      "Cache-Control": "public, max-age=300",
      ...headers,
    },
  });
}

/** `/blog/<slug>.md`: names the page as the original, so search engines show that one. */
export function loadBlogPostMarkdown({ params }: LoaderFunctionArgs, language: BlogLanguage) {
  const found = findVisiblePost(params.postSlug ?? "");
  const post = found && toBlogArticle(found, language);
  if (!post) throw new Response("Post not found", { status: 404 });
  return respondWith(buildBlogPostMarkdown(post), "text/markdown", {
    Link: `<${toBlogUrl(language, post.slug)}>; rel="canonical"`,
    ...(post.isDraft && { "X-Robots-Tag": "noindex" }),
  });
}

export function loadBlogFeed(language: BlogLanguage) {
  return respondWith(buildBlogFeed(listPublishedPosts(), language), "application/rss+xml");
}

/** `/llms.txt` is about luhive.com. A club with its own address has none. */
export function loadLlmsTxt({ context }: LoaderFunctionArgs) {
  if (context.get(clubSiteContext)) throw new Response("Not found", { status: 404 });
  return respondWith(buildLlmsTxt(listPublishedPosts()), "text/plain");
}

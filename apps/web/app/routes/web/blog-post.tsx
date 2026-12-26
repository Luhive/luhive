import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { BlogPostPage } from "~/modules/blog/components/blog-post-page";
import type { BlogDetailLoaderData } from "~/modules/blog/model/blog.types";
import { loadBlogPost } from "~/modules/blog/server/blog-loaders.server";

export { blogPostMeta as meta } from "~/modules/blog/model/blog-meta";

export const loader = (args: LoaderFunctionArgs) => loadBlogPost(args, "en");

export default function BlogPostRoute() {
  return <BlogPostPage {...useLoaderData<BlogDetailLoaderData>()} />;
}

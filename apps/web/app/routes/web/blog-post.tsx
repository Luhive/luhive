import { useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { BlogPostPage } from "~/modules/blog/components/blog-post-page";
import type { BlogDetailLoaderData } from "~/modules/blog/model/blog.types";
import { loadBlogPost } from "~/modules/blog/server/blog-loaders.server";
import { signUpForNewsletter } from "~/modules/newsletter/server/newsletter-action.server";

export { blogPostMeta as meta } from "~/modules/blog/model/blog-meta";

export const loader = (args: LoaderFunctionArgs) => loadBlogPost(args, "en");

export const action = (args: ActionFunctionArgs) => signUpForNewsletter(args, "en");

export default function BlogPostRoute() {
  return <BlogPostPage {...useLoaderData<BlogDetailLoaderData>()} />;
}

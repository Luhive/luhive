import { useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { BlogList } from "~/modules/blog/components/blog-list";
import type { BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { loadBlogList } from "~/modules/blog/server/blog-loaders.server";
import { signUpForNewsletter } from "~/modules/newsletter/server/newsletter-action.server";

export { blogListMeta as meta } from "~/modules/blog/model/blog-meta";

export const loader = (args: LoaderFunctionArgs) => loadBlogList(args, "en");

export const action = (args: ActionFunctionArgs) => signUpForNewsletter(args, "en");

export default function BlogPage() {
  return <BlogList {...useLoaderData<BlogListLoaderData>()} />;
}

import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { BlogList } from "~/modules/blog/components/blog-list";
import type { BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { loadBlogList } from "~/modules/blog/server/blog-loaders.server";

export { blogListMeta as meta } from "~/modules/blog/model/blog-meta";

export const loader = (args: LoaderFunctionArgs) => loadBlogList(args, "en");

export default function BlogPage() {
  return <BlogList {...useLoaderData<BlogListLoaderData>()} />;
}

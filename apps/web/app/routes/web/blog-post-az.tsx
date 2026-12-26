import type { LoaderFunctionArgs } from "react-router";
import { loadBlogPost } from "~/modules/blog/server/blog-loaders.server";

export { default, meta } from "~/routes/web/blog-post";

export const handle = { language: "az" };

export const loader = (args: LoaderFunctionArgs) => loadBlogPost(args, "az");

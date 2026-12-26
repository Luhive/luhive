import type { LoaderFunctionArgs } from "react-router";
import { loadBlogList } from "~/modules/blog/server/blog-loaders.server";

export { default, meta } from "~/routes/web/blog";

export const handle = { language: "az" };

export const loader = (args: LoaderFunctionArgs) => loadBlogList(args, "az");

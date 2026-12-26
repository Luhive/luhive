import type { LoaderFunctionArgs } from "react-router";
import { loadBlogPostMarkdown } from "~/modules/blog/server/blog-text-files.server";

export const loader = (args: LoaderFunctionArgs) => loadBlogPostMarkdown(args, "az");

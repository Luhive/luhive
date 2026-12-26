import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { loadBlogPost } from "~/modules/blog/server/blog-loaders.server";
import { signUpForNewsletter } from "~/modules/newsletter/server/newsletter-action.server";

export { default, meta } from "~/routes/web/blog-post";

export const handle = { language: "az" };

export const loader = (args: LoaderFunctionArgs) => loadBlogPost(args, "az");

export const action = (args: ActionFunctionArgs) => signUpForNewsletter(args, "az");

import { loadBlogFeed } from "~/modules/blog/server/blog-text-files.server";

export const loader = () => loadBlogFeed("en");

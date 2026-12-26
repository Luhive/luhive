import type { BlogLanguage } from "~/modules/blog/model/blog.types";

/** The name of the blog and the line under it. Change them here only. */
export const BLOG_NAME = "The Afterparty";

export const BLOG_TAGLINE: Record<BlogLanguage, string> = {
  en: "What stays after the event ends: recaps, people and practical guides from local communities.",
  az: "Tədbir bitəndən sonra qalanlar: icmalardan xəbərlər, insanlar və faydalı bələdçilər.",
};

/** For browser tabs, search results and share previews. */
export const BLOG_PAGE_TITLE = `Luhive Blog: ${BLOG_NAME}`;

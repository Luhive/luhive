import type { LoaderFunctionArgs } from "react-router";
import { BLOG_LANGUAGES } from "~/modules/blog/model/blog-schema";
import { generateBlogOgImage } from "~/modules/blog/server/blog-og-image.server";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

export async function loader({ request, params, context }: LoaderFunctionArgs) {
  const language = BLOG_LANGUAGES.find((candidate) => candidate === params.language);
  if (!language) return new Response("Unknown language", { status: 404 });

  const { supabase } = context.get(requestSupabaseContext);
  return generateBlogOgImage({
    supabase,
    origin: publicOrigin(request),
    language,
    slug: params.postSlug,
  });
}

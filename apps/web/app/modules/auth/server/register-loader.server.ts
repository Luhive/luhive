import { redirect } from "react-router";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { createClient } from "~/shared/lib/supabase/server";
import type { LoaderFunctionArgs } from "react-router";
import { Routes } from "~/shared/lib/routing/routes";

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { supabase, headers } = createClient(request);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    // On a club address everyone stays there, its owner too.
    if (context.get(clubSiteContext)) return redirect(Routes.home, { headers });

    const { data: community } = await supabase
      .from("communities")
      .select("slug")
      .eq("created_by", user.id)
      .single();

    if (community) {
      return redirect(Routes.community.detail(community.slug), { headers });
    }
    return redirect("/hub", { headers });
  }

  return Response.json({ user: null }, { headers });
}

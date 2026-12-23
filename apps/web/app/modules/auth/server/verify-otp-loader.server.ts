import { redirect } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { createClient } from "~/shared/lib/supabase/server";
import { Routes } from "~/shared/lib/routing/routes";

function getSafeReturnTo(returnTo: string | null): string | null {
  if (!returnTo) {
    return null;
  }

  return returnTo.startsWith("/") ? returnTo : null;
}

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { supabase, headers } = createClient(request);
  const url = new URL(request.url);

  const email = (url.searchParams.get("email") || "").trim();
  const communityId = (url.searchParams.get("communityId") || "").trim() || null;
  const returnTo = getSafeReturnTo(url.searchParams.get("returnTo"));

  if (!email) {
    return redirect("/signup", { headers });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    if (returnTo) {
      return redirect(returnTo, { headers });
    }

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

  return Response.json(
    {
      email,
      communityId,
      returnTo,
    },
    { headers }
  );
}

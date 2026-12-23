import { redirect } from "react-router";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { Routes } from "~/shared/lib/routing/routes";
import { createClient } from "~/shared/lib/supabase/server";
import type { ActionFunctionArgs } from "react-router";
import { getSafeReturnTo } from "~/modules/auth/server/safe-return-to.server";

export async function action({ request, context }: ActionFunctionArgs) {
  const { supabase, headers } = createClient(request);
  const formData = await request.formData();
  const returnTo = getSafeReturnTo(formData.get("returnTo") as string | null);

  const { error } = await supabase.auth.signOut();

  if (error) {
    return { success: false, error: error.message };
  }

  const defaultPath = context.get(clubSiteContext) ? Routes.home : Routes.hub;
  return redirect(returnTo || defaultPath, { headers });
}

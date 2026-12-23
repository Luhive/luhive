import { redirect } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { Routes } from "~/shared/lib/routing/routes";
import { getSafeReturnTo } from "~/modules/auth/server/safe-return-to.server";

export async function loader({ request, context }: LoaderFunctionArgs) {
	const url = new URL(request.url);
	const returnTo = getSafeReturnTo(url.searchParams.get("returnTo"));

	const defaultPath = context.get(clubSiteContext) ? Routes.home : Routes.hub;
	return redirect(returnTo || defaultPath);
}

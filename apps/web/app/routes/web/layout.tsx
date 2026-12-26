import type { Route } from "./+types/layout";
import { Outlet, useLoaderData, useLocation, useMatches } from "react-router";
import { HydrationBoundary } from "@tanstack/react-query";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";
import { dehydrateSeed } from "~/shared/lib/query/dehydrate-loader.server";
import { currentUserKey } from "~/shared/lib/query/query-keys";
import {
	getAdminCommunityIds,
	listManagedCommunities,
} from "~/modules/hub/data/hub-repo.server";
import { HubNavigation } from "~/modules/hub/components/hub-navigation";
import { ClubFooter } from "~/modules/club-site/components/club-footer";
import { CurrentUserClubHeader } from "~/modules/club-site/components/current-user-club-header";
import { useClubBrand } from "~/modules/club-site/hooks/use-club-brand";
import { HubFooter } from "~/modules/hub/components/hub-footer";
import { CurrentUserAccountActions } from "~/modules/hub/components/current-user-account-actions";
import { HubLegacyNavigation } from "~/modules/hub/components/legacy/hub-legacy-navigation";
import Footer from "~/shared/components/footer";
import { safeAreaGutterClassName } from "~/modules/hub/components/hub-grid-layout";
import { Routes } from "~/shared/lib/routing/routes";

export { links } from "~/modules/hub/model/hub-meta";

// Lines up with the club header and footer: 1120px of content plus a 20px gutter each side.
const clubWidthClassName = "max-w-[1160px] px-5";
const layoutWidthClassName = "container px-5";
const hubWidthClassName = `max-w-[1040px] ${safeAreaGutterClassName}`;
// Directory pages: 1080px of content plus a 16px gutter each side (docs/inmerge-2026-directory.md).
const directoryWidthClassName =
	"max-w-[1112px] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]";

export async function loader({ context }: Route.LoaderArgs) {
	const { supabase, findAuthUser } = context.get(requestSupabaseContext);
	const authUser = await findAuthUser();

	let profile = null;
	if (authUser) {
		const { data } = await supabase
			.from("profiles")
			.select("id, full_name, avatar_url")
			.eq("id", authUser.id)
			.single();
		profile = data ?? null;
	}

	const managedCommunities = authUser
		? getAdminCommunityIds(supabase, authUser.id).then((ids) =>
				listManagedCommunities(supabase, ids),
			)
		: Promise.resolve([]);

	const dehydratedState = await dehydrateSeed((queryClient) => {
		queryClient.setQueryData(currentUserKey, profile);
	});

	return {
		dehydratedState,
		viewerEmail: authUser?.email ?? null,
		managedCommunities,
	};
}

export function shouldRevalidate({
	formMethod,
	defaultShouldRevalidate,
}: {
	formMethod?: string;
	defaultShouldRevalidate: boolean;
}) {
	if (formMethod === "GET" || formMethod === undefined) return false;
	return defaultShouldRevalidate;
}

export default function TopNavigationLayout() {
	const { dehydratedState, viewerEmail, managedCommunities } =
		useLoaderData<typeof loader>();
	const clubBrand = useClubBrand();
	const matches = useMatches();
	const location = useLocation();
	const isFocusedRoute = matches.some(
		(m) =>
			typeof m.id === "string" &&
			(m.id.includes("announcement-new") || m.id.includes("event-register")),
	);
	const isCertificate = location.pathname.startsWith(Routes.certificate(""));
	const isRecap = [Routes.recaps.list("en"), Routes.recaps.list("az")].some((path) =>
		location.pathname.startsWith(path),
	);
	const usesHubWidth = location.pathname === Routes.profile || isCertificate || isRecap;
	const isDirectory = location.pathname.startsWith("/directory/");
	const luhiveWidthClassName = isDirectory
		? directoryWidthClassName
		: usesHubWidth
			? hubWidthClassName
			: layoutWidthClassName;
	const pageWidthClassName = clubBrand ? clubWidthClassName : luhiveWidthClassName;

	if (location.pathname === Routes.hubLegacy) {
		return (
			<HydrationBoundary state={dehydratedState}>
				<div className="min-h-screen container mx-auto px-5 bg-background flex flex-col">
					<HubLegacyNavigation />
					<main className="flex-1 pb-5 lg:pb-0">
						<Outlet />
					</main>
					<Footer />
				</div>
			</HydrationBoundary>
		);
	}

	return (
		<HydrationBoundary state={dehydratedState}>
			<div className="min-h-screen bg-background flex flex-col">
				{!isFocusedRoute && clubBrand && (
					<CurrentUserClubHeader
						brand={clubBrand}
						email={viewerEmail}
						managedCommunities={managedCommunities}
					/>
				)}
				{!isFocusedRoute && !clubBrand && (
					<HubNavigation
						widthClassName={pageWidthClassName}
						accountActions={
							<CurrentUserAccountActions
								email={viewerEmail}
								managedCommunities={managedCommunities}
								showCreateCommunity={!isCertificate}
							/>
						}
					/>
				)}
				<main
					// The pages in here are in English, also on a club site in another language.
					lang={clubBrand && clubBrand.language !== "en" ? "en" : undefined}
					className={
						isFocusedRoute
							? "flex-1"
							: `mx-auto flex w-full flex-1 flex-col pb-16 ${pageWidthClassName}`
					}
				>
					<Outlet />
				</main>
				{!isFocusedRoute && clubBrand && <ClubFooter brand={clubBrand} />}
				{!isFocusedRoute && !clubBrand && <HubFooter widthClassName={pageWidthClassName} />}
			</div>
		</HydrationBoundary>
	);
}

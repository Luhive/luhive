import { analytics } from "~/shared/lib/analytics/analytics";

/**
 * The directory funnel (docs/inmerge-2026-directory.md, "Distribution"): page
 * view comes from the Umami script; these are the steps after it. Counts and
 * triggers only: never the prompt text or who was opened.
 */
export const directoryAnalytics = {
	matchStarted: (signedIn: boolean) =>
		analytics.track("directory_match_started", { signed_in: signedIn }),
	signInShown: (trigger: "matchmaker" | "paywall") =>
		analytics.track("directory_signin_shown", { trigger }),
	matchDone: (count: number) =>
		analytics.track("directory_match_done", { count }),
	personOpened: (fromMatch: boolean) =>
		analytics.track("directory_person_opened", { from_match: fromMatch }),
	filterUsed: (filter: "search" | "type" | "role" | "day" | "track") =>
		analytics.track("directory_filter_used", { filter }),
};

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { SignInOverlay } from "~/modules/auth/components/sign-in-overlay";
import {
	FilterBar,
	buildFilterGroups,
} from "~/modules/directory/components/filter-bar";
import {
	LockedPeople,
	PeopleTable,
	PeopleTableFooter,
} from "~/modules/directory/components/people-table";
import { PersonSheet } from "~/modules/directory/components/person-sheet";
import {
	DIRECTORY_PAGE_SIZE,
	EMPTY_FILTERS,
	filterPeople,
	filtersToSearch,
	hasActiveFilters,
	pageCount,
	parseFilters,
	type ListFilterKey,
} from "~/modules/directory/model/directory-filters";
import { directoryAnalytics } from "~/modules/directory/model/directory-analytics";
import type {
	DirectoryFilters,
	DirectoryPerson,
} from "~/modules/directory/model/directory.types";
import { PAGE_PATH } from "~/modules/directory/model/inmerge-2026-content";
import type { DirectoryMatch } from "~/modules/directory/model/matchmaker.types";

const SEARCH_DEBOUNCE_MS = 120;
const noop = () => {};
const FILTER_PARAMS = ["q", "type", "role", "day", "track", "sort", "page"];

/** The filter query string plus whatever else is on the URL (UTM tags stay put). */
function buildSearch(filters: DirectoryFilters): string {
	const others = new URLSearchParams(window.location.search);
	for (const key of FILTER_PARAMS) others.delete(key);
	return [filtersToSearch(filters), others.toString()]
		.filter(Boolean)
		.join("&");
}

function readHashSlug(): string {
	try {
		return decodeURIComponent(window.location.hash.slice(1));
	} catch {
		return "";
	}
}

/**
 * Filter bar, table, footer and side sheet.
 *
 * Filter state starts from the URL (so a shared link renders filtered on the
 * server) and is written back with `history.replaceState`, not a router
 * navigation: every checkbox would otherwise wait on a loader round trip.
 *
 * Match mode: while the matchmaker has results, the table lists only those
 * people, best first, with closeness and reason. It acts like one more filter
 * (a tag in the active row; search and dropdowns narrow within it) but is kept
 * out of the URL, so paging and sorting state there is left as it was.
 */
export function DirectoryPeople({
	people,
	lockedCount,
	matches,
	onClearMatches,
}: {
	people: DirectoryPerson[];
	/** Attendees only signed-in viewers can see. Zero once signed in. */
	lockedCount: number;
	/** The latest matchmaker run, best first; null when match mode is off. */
	matches: DirectoryMatch[] | null;
	onClearMatches: () => void;
}) {
	const [searchParams] = useSearchParams();
	const [filters, setFilters] = useState(() => parseFilters(searchParams));
	const [query, setQuery] = useState(filters.q);
	const [openSlug, setOpenSlug] = useState<string | null>(null);
	const tableRef = useRef<HTMLElement>(null);
	const [announcement, setAnnouncement] = useState("");
	const loaded = useRef(false);

	const groups = useMemo(() => buildFilterGroups(people), [people]);
	const filtered = useMemo(
		() => filterPeople(people, filters),
		[people, filters],
	);
	// Signed out, the attendees held back still count toward the list and its
	// pages; those pages show blurred stand-ins. Filters only know the public
	// people, so the locked pages are left out while a filter is on.
	const lockedListed = hasActiveFilters(filters) ? 0 : lockedCount;
	const listed = filtered.length + lockedListed;
	const pages = pageCount(listed);
	const page = Math.min(filters.page, pages);
	const pageEnd = Math.min(page * DIRECTORY_PAGE_SIZE, listed);
	const lockedOnPage = Math.max(
		0,
		pageEnd - Math.max(filtered.length, (page - 1) * DIRECTORY_PAGE_SIZE),
	);

	const matchBySlug = useMemo(
		() => new Map((matches ?? []).map((match) => [match.slug, match])),
		[matches],
	);
	const matched = useMemo(() => {
		const bySlug = new Map(people.map((person) => [person.slug, person]));
		return (matches ?? []).flatMap((match) => {
			const person = bySlug.get(match.slug);
			return person ? [person] : [];
		});
	}, [people, matches]);
	const matchMode = matched.length > 0;
	// Sort is forced to "next" so the server's closeness order is kept.
	const matchedShown = useMemo(
		() => filterPeople(matched, { ...filters, sort: "next" }),
		[matched, filters],
	);

	const [signInOpen, setSignInOpen] = useState(false);
	const [signInReturnTo, setSignInReturnTo] = useState(PAGE_PATH);

	function signIn() {
		// Back to the same filtered view and page, which then shows everyone.
		const search = buildSearch({ ...filters, page });
		setSignInReturnTo(PAGE_PATH + (search ? `?${search}` : ""));
		directoryAnalytics.signInShown("paywall");
		setSignInOpen(true);
	}
	const openPerson = useMemo(
		() => people.find((person) => person.slug === openSlug) ?? null,
		[people, openSlug],
	);

	// A finished run: bring the table into view, put focus on it so keyboard and
	// screen-reader users start from the results, and say how many there are.
	useEffect(() => {
		if (!matches || matched.length === 0) return;
		const section = tableRef.current;
		if (!section) return;
		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		section.scrollIntoView({
			block: "start",
			behavior: reduceMotion ? "auto" : "smooth",
		});
		section.focus({ preventScroll: true });

		const total = matched.length;
		const message =
			`${total} ${total === 1 ? "person" : "people"} to meet, best match first.` +
			(matchedShown.length < total
				? ` ${matchedShown.length} fit your current filters.`
				: "");
		// Emptied first so the same text from a second run is read again.
		setAnnouncement("");
		const timer = window.setTimeout(() => setAnnouncement(message), 100);
		return () => window.clearTimeout(timer);
		// Only a new run moves focus; filter changes inside match mode do not.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [matches]);

	// Covers a row click, a match and a `#slug` link alike.
	useEffect(() => {
		if (openSlug) directoryAnalytics.personOpened(matchBySlug.has(openSlug));
		// Only when a different person opens, not when the matches change.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [openSlug]);

	// One "filter used" event per kind of filter per visit, not one per click.
	const filtersReported = useRef(new Set<string>());
	function reportFilter(filter: "search" | ListFilterKey) {
		if (filtersReported.current.has(filter)) return;
		filtersReported.current.add(filter);
		directoryAnalytics.filterUsed(filter);
	}

	// Search runs 120ms after the last keystroke.
	useEffect(() => {
		const timer = window.setTimeout(() => {
			if (query.trim()) reportFilter("search");
			setFilters((current) =>
				current.q === query ? current : { ...current, q: query, page: 1 },
			);
		}, SEARCH_DEBOUNCE_MS);
		return () => window.clearTimeout(timer);
	}, [query]);

	// On load: `#slug` opens that person.
	useEffect(() => {
		function openFromHash() {
			const slug = readHashSlug();
			if (!slug || !people.some((person) => person.slug === slug)) return false;
			setOpenSlug(slug);
			setFilters((current) => {
				const index = filterPeople(people, current).findIndex(
					(person) => person.slug === slug,
				);
				const target = Math.floor(index / DIRECTORY_PAGE_SIZE) + 1;
				return index < 0 || target === current.page
					? current
					: { ...current, page: target };
			});
			return true;
		}

		if (!loaded.current) {
			loaded.current = true;
			openFromHash();
		}

		const onHashChange = () => {
			if (!openFromHash() && !window.location.hash) setOpenSlug(null);
		};
		window.addEventListener("hashchange", onHashChange);
		return () => window.removeEventListener("hashchange", onHashChange);
	}, [people]);

	// Keep the URL in step with the filters and the open person.
	const urlWritten = useRef(false);
	useEffect(() => {
		if (!urlWritten.current) {
			// Nothing has changed yet on the first pass, and `#match` must survive it.
			urlWritten.current = true;
			return;
		}
		const search = buildSearch({ ...filters, page });
		const url =
			PAGE_PATH +
			(search ? `?${search}` : "") +
			(openSlug ? `#${encodeURIComponent(openSlug)}` : "");
		window.history.replaceState(window.history.state, "", url);
	}, [filters, page, openSlug]);

	function toggle(key: ListFilterKey, value: string) {
		reportFilter(key);
		setFilters((current) => ({
			...current,
			[key]: current[key].includes(value)
				? current[key].filter((item) => item !== value)
				: [...current[key], value],
			page: 1,
		}));
	}

	function clearFilters() {
		setQuery("");
		setFilters((current) => ({ ...EMPTY_FILTERS, sort: current.sort }));
	}

	function clearAll() {
		clearFilters();
		onClearMatches();
	}

	return (
		<section
			ref={tableRef}
			tabIndex={-1}
			aria-label={
				matchMode ? "Your matches at INMerge 2026" : "People at INMerge 2026"
			}
			className="scroll-mt-24 pt-2 outline-none"
		>
			<p role="status" className="sr-only">
				{announcement}
			</p>

			<div className="pb-3.5">
				<FilterBar
					groups={groups}
					filters={filters}
					query={query}
					onQueryChange={setQuery}
					onToggle={toggle}
					onClear={clearAll}
					matchTag={
						matchMode
							? { label: "Your matches", onRemove: onClearMatches }
							: undefined
					}
				/>
			</div>

			{matchMode ? (
				<>
					<PeopleTable
						people={matchedShown}
						matches={matchBySlug}
						page={1}
						sort="next"
						openSlug={openSlug}
						onSort={noop}
						onOpen={setOpenSlug}
						onClear={clearFilters}
					/>
					{/* At most 30 matches: one page, no pager. */}
					<PeopleTableFooter
						shown={matchedShown.length}
						total={matched.length}
						noun="matches"
						page={1}
						pages={1}
						onPage={noop}
					/>
				</>
			) : (
				<>
					<PeopleTable
						people={filtered}
						page={page}
						sort={filters.sort}
						openSlug={openSlug}
						onSort={() =>
							setFilters((current) => ({
								...current,
								sort: current.sort === "name" ? "next" : "name",
								page: 1,
							}))
						}
						onOpen={setOpenSlug}
						onClear={clearFilters}
						hasLocked={lockedOnPage > 0}
					/>

					{lockedOnPage > 0 ? (
						<LockedPeople
							rows={Math.min(Math.max(lockedOnPage, 7), 10)}
							lockedCount={lockedCount}
							onSignIn={signIn}
						/>
					) : null}

					<PeopleTableFooter
						shown={listed}
						total={people.length + lockedCount}
						page={page}
						pages={pages}
						onPage={(next) => {
							setFilters((current) => ({ ...current, page: next }));
							tableRef.current?.scrollIntoView({ block: "start" });
						}}
					/>
				</>
			)}

			{!matchMode && lockedCount > 0 && lockedListed === 0 ? (
				<p className="border-t border-border py-4 text-sm text-muted-foreground">
					Search and filters cover the {people.length} public profiles.{" "}
					<button
						type="button"
						onClick={signIn}
						className="rounded-sm font-medium text-foreground underline underline-offset-[3px] outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						Sign in to search all{" "}
						{(people.length + lockedCount).toLocaleString("en-US")}
					</button>
				</p>
			) : null}

			<SignInOverlay
				open={signInOpen && lockedCount > 0}
				onOpenChange={setSignInOpen}
				returnTo={signInReturnTo}
				title="Sign in to see everyone"
				description="The full attendee list is free with a Luhive account."
			/>

			<PersonSheet
				person={openPerson}
				matchReason={
					matchMode && openSlug
						? (matchBySlug.get(openSlug)?.reason ?? null)
						: null
				}
				onClose={() => setOpenSlug(null)}
			/>
		</section>
	);
}

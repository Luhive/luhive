import { useEffect, useId, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { SparklesIcon } from "@solar-icons/react/bold-duotone";
import { MagicWand3Icon } from "@solar-icons/react/linear";
import inmergeLogo from "~/assets/images/directory/inmerge-logo.png";
import { SignInOverlay } from "~/modules/auth/components/sign-in-overlay";
import { Button } from "~/shared/components/ui/button";
import { Spinner } from "~/shared/components/ui/spinner";
import { Textarea } from "~/shared/components/ui/textarea";
import { directoryAnalytics } from "~/modules/directory/model/directory-analytics";
import type {
	DirectoryPerson,
	DirectoryViewer,
} from "~/modules/directory/model/directory.types";
import {
	MATCH_EXAMPLES,
	PAGE_PATH,
	PROMPT_MAX_LENGTH,
	RUNS_PER_DAY,
} from "~/modules/directory/model/inmerge-2026-content";
import type {
	DirectoryMatch,
	MatchActionData,
} from "~/modules/directory/model/matchmaker.types";

const MATCH_HASH = "#match";
const PROMPT_KEY = "directory:inmerge-2026:prompt";

function readStoredPrompt(): string {
	try {
		return window.sessionStorage.getItem(PROMPT_KEY) ?? "";
	} catch {
		return "";
	}
}

function storePrompt(value: string | null) {
	try {
		if (value === null) window.sessionStorage.removeItem(PROMPT_KEY);
		else window.sessionStorage.setItem(PROMPT_KEY, value);
	} catch {
		// Private windows can refuse storage; the visitor retypes after sign-in.
	}
}

/**
 * "Who should you meet at INMerge?": describe yourself, sign in, get a ranked
 * list of people (docs/inmerge-2026-directory.md). The matches are not listed
 * here: they go up through `onMatches` and the people table shows them.
 */
export function Matchmaker({
	viewer,
	people,
	onMatches,
}: {
	viewer: DirectoryViewer | null;
	/** Everyone the viewer can see; matches for anyone else are dropped. */
	people: DirectoryPerson[];
	/** A run's matches, best first, or null when a run found no one. */
	onMatches: (matches: DirectoryMatch[] | null) => void;
}) {
	const headingId = useId();
	const fieldId = useId();
	const fetcher = useFetcher<MatchActionData>();
	const [text, setText] = useState(viewer?.bio ?? "");
	const fieldRef = useRef<HTMLTextAreaElement>(null);
	const resumed = useRef(false);
	const [signInOpen, setSignInOpen] = useState(false);
	const awaitingSignIn = useRef(false);

	const prompt = text.trim();
	const busy = fetcher.state !== "idle";
	const result = fetcher.data;
	const runsLeft = result?.ok ? result.runsLeft : (viewer?.runsLeft ?? null);
	const slugs = new Set(people.map((person) => person.slug));
	// A slug the viewer cannot see (or that left the listing) is not a match to show.
	const matches = result?.ok
		? (result.matches?.filter((match) => slugs.has(match.slug)) ?? null)
		: undefined;

	function run(value: string) {
		fetcher.submit({ prompt: value }, { method: "post", action: PAGE_PATH });
	}

	// Each finished run hands its list to the table. Errors and "coming soon"
	// leave whatever the table already shows.
	useEffect(() => {
		if (matches === undefined || matches === null) return;
		directoryAnalytics.matchDone(matches.length);
		onMatches(matches.length > 0 ? matches : null);
		// Once per response: `fetcher.data` is a new object for every run.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [fetcher.data]);

	// Back from /login?returnTo=…%23match: restore the prompt and run it.
	useEffect(() => {
		if (resumed.current) return;
		resumed.current = true;

		const stored = readStoredPrompt();
		if (!stored) return;
		setText(stored);

		if (window.location.hash !== MATCH_HASH || !viewer) return;
		storePrompt(null);
		window.history.replaceState(
			window.history.state,
			"",
			window.location.pathname + window.location.search,
		);
		run(stored);
		// Runs once on load; `run` and `viewer` are stable for that first pass.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Signed in from the overlay without leaving the page: run the waiting prompt.
	useEffect(() => {
		if (!viewer || !awaitingSignIn.current) return;
		awaitingSignIn.current = false;
		setSignInOpen(false);

		const stored = readStoredPrompt();
		storePrompt(null);
		if (window.location.hash === MATCH_HASH) {
			window.history.replaceState(
				window.history.state,
				"",
				window.location.pathname + window.location.search,
			);
		}
		if (stored) run(stored);
		// Reacts to the viewer appearing; `run` is stable enough for that.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [viewer]);

	function findMatches() {
		if (!prompt || busy) return;
		directoryAnalytics.matchStarted(viewer !== null);
		if (!viewer) {
			// Kept in session storage too, so it survives Google's round trip.
			storePrompt(prompt);
			awaitingSignIn.current = true;
			directoryAnalytics.signInShown("matchmaker");
			setSignInOpen(true);
			return;
		}
		storePrompt(null);
		run(prompt);
	}

	let status: string | null = null;
	if (busy)
		status = "Reading what you shared and finding people. This takes about 15 seconds.";
	else if (result?.ok && matches === null)
		status = "Saved. Your matches are coming soon.";
	else if (result?.ok && matches?.length === 0)
		status = "No clear matches. Add more about what you do.";
	else if (result && !result.ok && result.reason === "limit")
		status = `You used today's ${RUNS_PER_DAY} runs. Try again tomorrow.`;
	else if (result && !result.ok && result.reason === "signed_out")
		status = "Sign in to get your matches.";
	else if (result && !result.ok && result.reason === "server")
		status = "Could not find matches right now. Try again.";

	return (
		<section
			id="match"
			aria-labelledby={headingId}
			className="grid scroll-mt-24 gap-4 pt-14 pb-12 sm:pt-16"
		>
			<h2
				id={headingId}
				className="mb-2 text-center text-2xl leading-[1.6] font-medium tracking-[-0.015em] sm:leading-8"
			>
				Who <span className="directory-underline">should</span> you meet at{" "}
				<span className="whitespace-nowrap">
					<img
						src={inmergeLogo}
						alt=""
						width={26}
						height={26}
						className="mr-1.5 inline-block size-[26px] rounded-md align-[-4px]"
					/>
					INMerge?
				</span>
			</h2>

			<div className="rounded-[14px] border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors focus-within:border-foreground/25">
				<label htmlFor={fieldId} className="sr-only">
					About you
				</label>
				<Textarea
					id={fieldId}
					ref={fieldRef}
					rows={4}
					value={text}
					maxLength={PROMPT_MAX_LENGTH}
					onChange={(event) => setText(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
							event.preventDefault();
							findMatches();
						}
					}}
					placeholder="Tell us what you do and what you are building…"
					className="min-h-[104px] resize-none rounded-b-none rounded-t-[14px] border-0 px-[18px] pt-4 pb-1.5 leading-normal shadow-none [field-sizing:fixed] focus-visible:ring-0 md:text-[15px]"
				/>
				<div className="flex items-center justify-end px-3 pt-2.5 pb-3">
					<Button
						type="button"
						size="sm"
						onClick={findMatches}
						disabled={!prompt || busy}
						className="gap-1.5 px-4 text-[13px] font-semibold has-[>svg]:px-4 disabled:bg-[#FFD3BD] disabled:opacity-100"
					>
						{busy ? <Spinner /> : <SparklesIcon size={16} />}
						Find matches
					</Button>
				</div>
			</div>

			<ul aria-label="Examples" className="flex flex-wrap justify-center gap-2">
				{MATCH_EXAMPLES.map((example) => (
					<li key={example.label}>
						<button
							type="button"
							onClick={() => {
								setText(example.prompt);
								fieldRef.current?.focus();
							}}
							className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[13px] text-muted-foreground transition-colors outline-none hover:border-foreground/25 hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
						>
							<MagicWand3Icon size={14} />
							{example.label}
						</button>
					</li>
				))}
			</ul>

			<p className="text-center text-xs text-muted-foreground tabular-nums">
				{runsLeft !== null && runsLeft < RUNS_PER_DAY
					? `${runsLeft} of ${RUNS_PER_DAY} runs left today`
					: `Free with a Luhive account, ${RUNS_PER_DAY} runs a day`}
			</p>

			<p
				role="status"
				className="text-center text-sm font-medium empty:hidden"
			>
				{status}
			</p>

			<SignInOverlay
				open={signInOpen && !viewer}
				onOpenChange={setSignInOpen}
				returnTo={PAGE_PATH + MATCH_HASH}
				title="Sign in to get your matches"
			/>
		</section>
	);
}

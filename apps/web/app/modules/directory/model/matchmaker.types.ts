/**
 * The contract between the matchmaker action (server) and the page (browser).
 * Spec: docs/inmerge-2026-directory.md, "Matchmaker".
 */

/** One person matched to the visitor's description. */
export type DirectoryMatch = {
	slug: string;
	/** One or two sentences on why this person is worth meeting. */
	reason: string;
	/** How close the person is to what the visitor described: integer, 0 to 100. */
	closeness: number;
};

export type MatchActionData =
	| {
			ok: true;
			runsLeft: number;
			/**
			 * Best first (closeness never increases down the list), 20 to 30 people
			 * when the listing has that many good candidates. Fewer, possibly none,
			 * when the visitor ruled kinds of people out and few of the rest fit.
			 * Null when ranking is not set up: the prompt was stored and nothing more.
			 */
			matches: DirectoryMatch[] | null;
	  }
	| {
			ok: false;
			reason: "signed_out" | "empty" | "limit" | "server";
	  };

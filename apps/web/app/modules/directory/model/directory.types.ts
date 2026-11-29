export type PersonType = "investor" | "founder" | "ecosystem" | "speaker";

export type InmergeRole =
	| "keynote"
	| "speaker"
	| "moderator"
	| "judge"
	| "attendee";

export type DirectorySession = {
	/** As published, e.g. `2026-11-30 11:45-12:30`. */
	when: string;
	track: string;
	title: string;
	role: string;
};

/** One visible row of a directory listing. Hidden rows never reach this type. */
export type DirectoryPerson = {
	slug: string;
	name: string;
	role: string;
	company: string;
	type: PersonType;
	roles: InmergeRole[];
	tracks: string[];
	/** ISO dates, e.g. `2026-11-30`. */
	days: string[];
	sessions: DirectorySession[];
	summary: string;
	bio: string;
	linkedinUrl: string | null;
	/** Empty when the source has no public link (the INMerge app attendee list). */
	sourceUrl: string;
	sourceLabel: string;
	/** Start of the earliest session, used for the default order. Null when not on the agenda. */
	firstSession: string | null;
};

export type DirectorySort = "next" | "name";

export type DirectoryFilters = {
	q: string;
	type: string[];
	role: string[];
	day: string[];
	track: string[];
	sort: DirectorySort;
	page: number;
};

export type DirectoryViewer = {
	/** `profiles.bio`, used to prefill the matchmaker. */
	bio: string | null;
	/** Null when the limit table could not be read; the server still enforces the limit. */
	runsLeft: number | null;
};

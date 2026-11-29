import type {
	InmergeRole,
	PersonType,
} from "~/modules/directory/model/directory.types";

/** Copy and labels for /directory/inmerge-2026. Spec: docs/inmerge-2026-directory.md. */

export const LISTING = "inmerge-2026";
export const PAGE_PATH = "/directory/inmerge-2026";

export const RUNS_PER_DAY = 10;
export const PROMPT_MAX_LENGTH = 2000;

/** Where listed people ask to be changed or removed. */
export const REMOVAL_EMAIL = "support@luhive.com";

export const PUBLISHED_ISO = "2026-11-28";
export const PUBLISHED_LABEL = "28 November 2026";

export const HEADING =
	"Ultimate database for INMerge 2026: speakers, investors and founders";

export const TYPE_LABEL: Record<PersonType, string> = {
	investor: "Investor",
	founder: "Founder",
	ecosystem: "Corporate and ecosystem",
	speaker: "Speaker",
};

export const ROLE_LABEL: Record<InmergeRole, string> = {
	keynote: "Keynote",
	speaker: "Speaker",
	moderator: "Moderator",
	judge: "INBattle judge",
	attendee: "Attendee",
};

export const DAY_LABEL: Record<string, string> = {
	"2026-11-29": "Nov 29 · Forum",
	"2026-11-30": "Nov 30",
	"2026-12-01": "Dec 1",
};

export const MATCH_EXAMPLES = [
	{
		label: "Seed fintech raising a round",
		prompt: "Seed-stage fintech from Baku, raising our first round",
	},
	{
		label: "Climate startup looking for pilots",
		prompt: "Climate hardware startup piloting with energy companies",
	},
	{
		label: "AI startup selling to banks",
		prompt: "AI startup selling to banks and insurers in the region",
	},
	{
		label: "Investor in health startups",
		prompt: "Early-stage investor looking at health and longevity startups",
	},
] as const;

/** Shown on the page and mirrored word for word in the FAQPage JSON-LD. */
export const FAQ = [
	{
		question: "What is this directory?",
		answer:
			"The speakers and attendees of INMerge 2026 in Baku, 29 November to 1 December, with their role, company and LinkedIn. Speakers and people who posted that they attend are open to everyone; the full list of more than 1,700 attendees is free with a Luhive account.",
	},
	{
		question: "When and where is INMerge 2026?",
		answer:
			"The Investment Forum is on 29 November. The Summit runs 30 November to 1 December 2026 at Baku Convention Center, Azerbaijan.",
	},
	{
		question: "Who is speaking at INMerge 2026?",
		answer:
			"Speakers, moderators, keynotes and INBattle judges from the official agenda are in the table above. Filter by role or day to see who is on stage when.",
	},
	{
		question: "Which investors attend INMerge 2026?",
		answer:
			"Pick “Investor” under Type. The list covers VCs, angels and fund managers on the agenda and among the attendees.",
	},
	{
		question: "Where does the data come from?",
		answer:
			"INMerge's speaker pages and agenda, the INMerge attendee list, and public profiles, posts and news. Each entry names its source. We do not list travel plans or contact details. To change or remove your entry, email support@luhive.com.",
	},
] as const;

const MONTHS: Record<string, string> = { "11": "Nov", "12": "Dec" };

/** `2026-11-30 11:45-12:30` becomes `{ day: "Nov 30", time: "11:45" }`. */
export function formatSessionStart(when: string): { day: string; time: string } {
	const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(when);
	if (!match) return { day: "", time: "" };
	return {
		day: `${MONTHS[match[2]] ?? match[2]} ${Number(match[3])}`,
		time: match[4],
	};
}

export function initials(name: string): string {
	return name
		.replace(/^(Dr\.|Prof\.)\s+/i, "")
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((word) => word[0])
		.join("")
		.toUpperCase();
}

/** `linkedin.com/in/{username}`; falls back to the URL when it has another shape. */
export function linkedinUsername(url: string): string {
	const match = /linkedin\.com\/(?:in|company)\/([^/?#]+)/i.exec(url);
	if (!match) return url;
	try {
		return decodeURIComponent(match[1]);
	} catch {
		return match[1];
	}
}

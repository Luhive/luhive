import type {
	DirectoryPerson,
	DirectorySession,
	InmergeRole,
	PersonType,
} from "~/modules/directory/model/directory.types";

/** Rows from the INMerge app's attendee list have a source label but no public link. */
const APP_LIST_LABEL = "INMerge app attendee list";

function parseCsv(text: string): Record<string, string>[] {
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let quoted = false;

	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (quoted) {
			if (char === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else {
					quoted = false;
				}
			} else {
				field += char;
			}
		} else if (char === '"') {
			quoted = true;
		} else if (char === ",") {
			row.push(field);
			field = "";
		} else if (char === "\n") {
			row.push(field);
			rows.push(row);
			row = [];
			field = "";
		} else if (char !== "\r") {
			field += char;
		}
	}
	if (field || row.length > 0) {
		row.push(field);
		rows.push(row);
	}

	const header = rows.shift() ?? [];
	return rows
		.filter((cells) => cells.length === header.length)
		.map((cells) =>
			Object.fromEntries(header.map((key, index) => [key, cells[index]])),
		);
}

function splitPipes(value: string): string[] {
	return value
		.split("|")
		.map((item) => item.trim())
		.filter(Boolean);
}

function parseSessions(value: string): DirectorySession[] {
	if (!value.trim()) return [];
	return value.split(" || ").map((part) => {
		const [when = "", track = "", title = "", role = ""] = part
			.split(" | ")
			.map((item) => item.trim());
		return { when, track, title, role };
	});
}

function toPerson(row: Record<string, string>): DirectoryPerson {
	const sessions = parseSessions(row.sessions);
	const starts = sessions.map((session) => session.when).filter(Boolean).sort();
	return {
		slug: row.slug,
		name: row.name,
		role: row.role,
		company: row.company,
		type: row.type as PersonType,
		roles: splitPipes(row.inmerge_roles) as InmergeRole[],
		tracks: splitPipes(row.tracks),
		days: splitPipes(row.days),
		sessions,
		summary: row.summary,
		bio: row.bio,
		linkedinUrl: row.linkedin_url || null,
		sourceUrl: row.source_url,
		sourceLabel: row.source_label,
		firstSession: starts[0] ?? null,
	};
}

/**
 * Typed, visible rows of a directory CSV in the default order. Used by the
 * scripts in `apps/web/scripts` that import a listing into the database and
 * build its embeddings; the CSV itself stays out of the repository.
 */
export function parseDirectoryCsv(text: string): DirectoryPerson[] {
	const seen = new Set<string>();
	const people = parseCsv(text)
		// Data rules: hidden rows never render, and every row names its source. Rows
		// from the INMerge app's attendee list have a label but no public link.
		.filter(
			(row) =>
				row.hidden !== "true" &&
				row.slug &&
				(row.source_url || row.source_label === APP_LIST_LABEL),
		)
		.filter((row) => {
			if (seen.has(row.slug)) return false;
			seen.add(row.slug);
			return true;
		})
		.map(toPerson);

	// Default order: earliest session first, then name. People with no session go last.
	return people.sort(
		(a, b) =>
			(a.firstSession ?? "9999").localeCompare(b.firstSession ?? "9999") ||
			a.name.localeCompare(b.name, "en"),
	);
}

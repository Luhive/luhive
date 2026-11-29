import type { DirectoryPerson } from "~/modules/directory/model/directory.types";

/**
 * The text one person is embedded from: role, company, summary or bio, and
 * session titles (docs/inmerge-2026-directory.md, "Level 2: semantic"). The
 * build script hashes it, so a person is re-embedded only when it changes.
 */
export function embeddingText(person: DirectoryPerson): string {
	const sessions = person.sessions.map((session) => session.title).filter(Boolean);

	return [
		`${person.name}. ${[person.role, person.company].filter(Boolean).join(", ")}.`,
		`Type: ${person.type}.`,
		(person.bio || person.summary).slice(0, 1500),
		sessions.length > 0 ? `Sessions: ${sessions.join("; ")}.` : "",
	]
		.filter(Boolean)
		.join("\n");
}

const CANDIDATE_ABOUT_LENGTH = 320;

/**
 * The shorter text the matchmaker's chat model reads for one candidate. Kept
 * apart from `embeddingText`, whose output is hashed into stored embeddings.
 */
export function candidateText(person: DirectoryPerson): string {
	const sessions = person.sessions.map((session) => session.title).filter(Boolean);
	const about = (person.bio || person.summary).replace(/\s+/g, " ").trim();

	return [
		`${person.name}. ${[person.role, person.company].filter(Boolean).join(", ")}.`,
		`Type: ${person.type}.`,
		about.length > CANDIDATE_ABOUT_LENGTH
			? `${about.slice(0, CANDIDATE_ABOUT_LENGTH).trimEnd()}…`
			: about,
		sessions.length > 0 ? `Sessions: ${sessions.join("; ")}.` : "",
	]
		.filter(Boolean)
		.join("\n");
}

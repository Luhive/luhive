import type {
	DirectoryFilters,
	DirectoryPerson,
} from "~/modules/directory/model/directory.types";

/** Filter state for a directory table: parsing it from the URL, writing it back, applying it. */

export const DIRECTORY_PAGE_SIZE = 50;

export const EMPTY_FILTERS: DirectoryFilters = {
	q: "",
	type: [],
	role: [],
	day: [],
	track: [],
	sort: "next",
	page: 1,
};

const LIST_KEYS = ["type", "role", "day", "track"] as const;
export type ListFilterKey = (typeof LIST_KEYS)[number];

/** Lowercase, strip accents, and map ı to i and ə to e, so "sahin" finds "Şahin". */
export function fold(value: string): string {
	return value
		.toLowerCase()
		.replace(/ı/g, "i")
		.replace(/ə/g, "e")
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "");
}

const haystacks = new WeakMap<DirectoryPerson, string>();

function haystack(person: DirectoryPerson): string {
	let value = haystacks.get(person);
	if (value === undefined) {
		value = fold(
			[
				person.name,
				person.company,
				person.role,
				person.bio || person.summary,
				...person.sessions.map((session) => session.title),
			].join(" "),
		);
		haystacks.set(person, value);
	}
	return value;
}

function parseList(value: string | null): string[] {
	if (!value) return [];
	return [
		...new Set(
			value
				.split(",")
				.map((item) => item.trim())
				.filter(Boolean),
		),
	];
}

export function parseFilters(params: URLSearchParams): DirectoryFilters {
	const page = Number.parseInt(params.get("page") ?? "", 10);
	return {
		q: (params.get("q") ?? "").slice(0, 200),
		type: parseList(params.get("type")),
		role: parseList(params.get("role")),
		day: parseList(params.get("day")),
		track: parseList(params.get("track")),
		sort: params.get("sort") === "name" ? "name" : "next",
		page: Number.isFinite(page) && page > 0 ? page : 1,
	};
}

/** `?q=&type=investor,founder&page=2` without the `?`. Empty when nothing is set. */
export function filtersToSearch(filters: DirectoryFilters): string {
	const parts: string[] = [];
	const add = (key: string, value: string) =>
		parts.push(`${key}=${encodeURIComponent(value).replace(/%2C/g, ",")}`);

	if (filters.q.trim()) add("q", filters.q.trim());
	for (const key of LIST_KEYS) {
		if (filters[key].length > 0) add(key, filters[key].join(","));
	}
	if (filters.sort === "name") add("sort", "name");
	if (filters.page > 1) add("page", String(filters.page));
	return parts.join("&");
}

export function hasActiveFilters(filters: DirectoryFilters): boolean {
	return (
		filters.q.trim() !== "" || LIST_KEYS.some((key) => filters[key].length > 0)
	);
}

function byName(a: DirectoryPerson, b: DirectoryPerson): number {
	return a.name.localeCompare(b.name, "en");
}

/** AND across filters, OR inside one. Every search word must match. */
export function filterPeople(
	people: DirectoryPerson[],
	filters: DirectoryFilters,
): DirectoryPerson[] {
	const words = fold(filters.q).split(/\s+/).filter(Boolean);
	const type = new Set(filters.type);
	const role = new Set(filters.role);
	const day = new Set(filters.day);
	const track = new Set(filters.track);

	const list = people.filter(
		(person) =>
			(type.size === 0 || type.has(person.type)) &&
			(role.size === 0 || person.roles.some((value) => role.has(value))) &&
			(day.size === 0 || person.days.some((value) => day.has(value))) &&
			(track.size === 0 || person.tracks.some((value) => track.has(value))) &&
			(words.length === 0 ||
				words.every((word) => haystack(person).includes(word))),
	);

	// The server already returns people in the default order: earliest session, then name.
	return filters.sort === "name" ? [...list].sort(byName) : list;
}

export function pageCount(total: number): number {
	return Math.max(1, Math.ceil(total / DIRECTORY_PAGE_SIZE));
}

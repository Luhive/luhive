import {
	AltArrowDownIcon,
	AltArrowRightIcon,
	ArrowRightUpIcon,
	LockKeyholeMinimalisticIcon,
} from "@solar-icons/react/linear";
import { Button } from "~/shared/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "~/shared/components/ui/table";
import { cn } from "~/shared/lib/utils/cn";
import { MatchReason } from "~/modules/directory/components/match-reason";
import { LinkedinMark } from "~/modules/directory/components/directory-icons";
import {
	Initials,
	RolePills,
	TypePill,
} from "~/modules/directory/components/person-pills";
import { DIRECTORY_PAGE_SIZE } from "~/modules/directory/model/directory-filters";
import type { DirectoryMatch } from "~/modules/directory/model/matchmaker.types";
import type {
	DirectoryPerson,
	DirectorySort,
} from "~/modules/directory/model/directory.types";
import {
	ROLE_LABEL,
	TYPE_LABEL,
	initials,
	linkedinUsername,
} from "~/modules/directory/model/inmerge-2026-content";

/**
 * Below 760px each row becomes a compact card: a larger avatar on the left, then
 * name, role and pills. The header row and the LinkedIn column go away there;
 * LinkedIn is one tap away in the side sheet.
 */
const headClassName =
	"h-auto px-2 py-[7px] text-xs font-semibold text-muted-foreground";
const cellClassName = "px-2 py-1.5 max-[759px]:block max-[759px]:p-0";
const stackedGap = "max-[759px]:mt-2";

function clampCloseness(value: number): number {
	return Math.max(0, Math.min(100, Math.round(value)));
}

/** How close a match is: the number and a thin bar under it. */
function Closeness({ value }: { value: number }) {
	const percent = clampCloseness(value);
	return (
		<div role="img" aria-label={`${percent}% match`} className="grid w-10 gap-1">
			<span
				aria-hidden="true"
				className="text-[12.5px] leading-none font-semibold text-primary tabular-nums"
			>
				{percent}%
			</span>
			<span aria-hidden="true" className="h-[3px] rounded-full bg-border">
				<span
					className="block h-full rounded-full bg-primary"
					style={{ width: `${percent}%` }}
				/>
			</span>
		</div>
	);
}

function PersonRow({
	person,
	match,
	hidden,
	open,
	onOpen,
}: {
	person: DirectoryPerson;
	/** Set in match mode: adds the closeness column and the reason line. */
	match?: DirectoryMatch;
	hidden: boolean;
	open: boolean;
	onOpen: (slug: string) => void;
}) {
	// Rows off the current page stay in the HTML for crawlers, as plain text:
	// 200 extra rows of pills and icons would triple the size of the page.
	if (hidden) {
		return (
			<tr data-slug={person.slug} hidden>
				<td>{person.name}</td>
				<td>
					{person.role} · {person.company}
				</td>
				<td>{TYPE_LABEL[person.type] ?? person.type}</td>
				<td>{person.roles.map((role) => ROLE_LABEL[role] ?? role).join(", ")}</td>
				<td>
					{person.linkedinUrl ? (
						<a href={person.linkedinUrl} rel="noopener noreferrer">
							{linkedinUsername(person.linkedinUrl)}
						</a>
					) : null}
				</td>
			</tr>
		);
	}

	return (
		<TableRow
			data-slug={person.slug}
			data-state={open ? "selected" : undefined}
			tabIndex={0}
			aria-haspopup="dialog"
			onClick={(event) => {
				if ((event.target as HTMLElement).closest("a")) return;
				onOpen(person.slug);
			}}
			onKeyDown={(event) => {
				if (event.target !== event.currentTarget) return;
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					onOpen(person.slug);
				}
			}}
			className="cursor-pointer outline-none focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=selected]:bg-muted/50 max-[759px]:relative max-[759px]:block max-[759px]:py-3.5 max-[759px]:pr-9 max-[759px]:pl-12 max-[759px]:active:bg-muted"
		>
			{match ? (
				<TableCell className={cn(cellClassName, "w-14 max-[759px]:hidden")}>
					<Closeness value={match.closeness} />
				</TableCell>
			) : null}
			<TableCell className={cellClassName}>
				<div
					className={cn(
						"flex min-w-0 items-center gap-2",
						// A long name pushes the closeness chip to its own line, not off the card.
						match && "max-[759px]:flex-wrap max-[759px]:gap-y-1",
					)}
				>
					<Initials
						value={initials(person.name)}
						className="max-[759px]:absolute max-[759px]:top-3.5 max-[759px]:left-0 max-[759px]:size-9 max-[759px]:text-xs"
					/>
					<span className="font-semibold max-[759px]:text-[15px]">
						{person.name}
					</span>
					{/* Phones: the closeness column is gone, so it sits by the name. */}
					{match ? (
						<span className="shrink-0 rounded-full border border-primary/40 px-1.5 text-[11px] leading-[18px] font-semibold text-primary tabular-nums min-[760px]:hidden">
							{clampCloseness(match.closeness)}% match
						</span>
					) : null}
					{/* Phones only: a chevron marks the row as something to tap. */}
					<AltArrowRightIcon
						size={16}
						className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground/70 min-[760px]:hidden"
					/>
				</div>
			</TableCell>
			{match ? (
				// Match mode: this is the one column that wraps, so it takes whatever
				// width the others leave; the role line and the reason both wrap.
				<TableCell
					className={cn(
						cellClassName,
						"w-full min-w-[240px] whitespace-normal max-[759px]:mt-0.5 max-[759px]:min-w-0",
					)}
				>
					<div
						title={`${person.role}, ${person.company}`}
						className="line-clamp-2"
					>
						{person.role}{" "}
						<span className="text-muted-foreground">· {person.company}</span>
					</div>
					<p className="mt-0.5 text-[12.5px] leading-[1.4] text-muted-foreground max-[759px]:mt-1 max-[759px]:text-[13px]">
						<MatchReason text={match.reason} />
					</p>
				</TableCell>
			) : (
				<TableCell
					title={`${person.role}, ${person.company}`}
					className={cn(
						cellClassName,
						"max-w-[340px] truncate max-[759px]:mt-0.5 max-[759px]:line-clamp-2 max-[759px]:max-w-none max-[759px]:whitespace-normal",
					)}
				>
					{person.role}{" "}
					<span className="text-muted-foreground">· {person.company}</span>
				</TableCell>
			)}
			<TableCell
				className={cn(
					cellClassName,
					stackedGap,
					// Match cards on phones drop the badges: closeness and the reason
					// already say why this person is listed.
					match
						? "max-[759px]:hidden"
						: "max-[759px]:mr-1 max-[759px]:inline-block",
				)}
			>
				<TypePill type={person.type} />
			</TableCell>
			<TableCell
				className={cn(
					cellClassName,
					stackedGap,
					match
						? "max-[759px]:hidden"
						: "max-[759px]:inline-block max-[759px]:whitespace-normal",
				)}
			>
				<div className="flex gap-1 max-[759px]:flex-wrap">
					<RolePills roles={person.roles} />
				</div>
			</TableCell>
			<TableCell
				className={cn(
					cellClassName,
					// Narrower in match mode, where the reason column needs the room.
					match ? "max-w-[140px]" : "max-w-[210px]",
					"max-[759px]:hidden",
				)}
			>
				{person.linkedinUrl ? (
					<a
						href={person.linkedinUrl}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={`${linkedinUsername(person.linkedinUrl)}, ${person.name} on LinkedIn`}
						className="inline-flex max-w-full items-center gap-1 rounded-sm text-[12.5px] text-muted-foreground outline-none hover:text-foreground hover:underline hover:underline-offset-2 focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						<LinkedinMark />
						<span className="truncate">
							{linkedinUsername(person.linkedinUrl)}
						</span>
						<ArrowRightUpIcon size={12} className="shrink-0" />
					</a>
				) : (
					<span className="text-muted-foreground">–</span>
				)}
			</TableCell>
		</TableRow>
	);
}

/**
 * Stand-ins for the attendees only signed-in viewers can see. The text is made
 * up and blurred: no real person's data is sent to a signed-out browser.
 */
const PLACEHOLDER_PEOPLE: DirectoryPerson[] = [
	["Attendee Name", "Product Manager", "Company name", "ecosystem"],
	["Another Person", "Co-Founder and CEO", "Startup", "founder"],
	["Someone Else", "Investment Associate", "Venture fund", "investor"],
	["Guest Attendee", "Head of Digital Transformation", "Holding company", "ecosystem"],
	["Name Surname", "Software Engineer", "Technology company", "ecosystem"],
	["First Lastname", "Founder", "New venture", "founder"],
	["Attendee Person", "Business Development Lead", "Bank", "ecosystem"],
	["Other Attendee", "Managing Partner", "Capital partners", "investor"],
	["Person Name", "Marketing Director", "Agency", "ecosystem"],
	["Guest Name", "Chief Technology Officer", "Product studio", "founder"],
].map(([name, role, company, type], index) => ({
	slug: `locked-${index}`,
	name,
	role,
	company,
	type: type as DirectoryPerson["type"],
	roles: ["attendee"],
	tracks: [],
	days: [],
	sessions: [],
	summary: "",
	bio: "",
	linkedinUrl: null,
	sourceUrl: "",
	sourceLabel: "",
	firstSession: null,
}));

const noop = () => {};

/**
 * The paywall: blurred stand-in rows with a sign-in card over them. Shown to
 * signed-out viewers on the pages that hold the attendees they cannot see yet.
 */
export function LockedPeople({
	rows,
	lockedCount,
	onSignIn,
}: {
	/** How many stand-in rows to draw behind the card. */
	rows: number;
	lockedCount: number;
	onSignIn: () => void;
}) {
	return (
		<div className="relative overflow-hidden border-b border-border">
			<div
				aria-hidden="true"
				inert
				className="pointer-events-none blur-[5px] select-none"
			>
				<Table className="text-[13px] leading-[1.35] max-[759px]:block">
					<TableBody className="max-[759px]:block [&_tr:last-child]:border-b">
						{Array.from({ length: rows }, (_, index) => (
							<PersonRow
								key={index}
								person={PLACEHOLDER_PEOPLE[index % PLACEHOLDER_PEOPLE.length]}
								hidden={false}
								open={false}
								onOpen={noop}
							/>
						))}
					</TableBody>
				</Table>
			</div>

			<div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-background/30 via-background/70 to-background px-4 max-[759px]:content-start max-[759px]:pt-16">
				<div className="grid max-w-[360px] justify-items-center gap-2 rounded-2xl border border-border bg-background px-6 py-6 text-center shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
					<span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
						<LockKeyholeMinimalisticIcon size={20} />
					</span>
					<p className="text-base font-semibold">
						{lockedCount.toLocaleString("en-US")} more attendees
					</p>
					<p className="text-sm text-muted-foreground">
						The full attendee list is free with a Luhive account.
					</p>
					<Button
						type="button"
						onClick={onSignIn}
						className="mt-2 font-semibold"
					>
						Sign in to see everyone
					</Button>
				</div>
			</div>
		</div>
	);
}

export function PeopleTable({
	people,
	matches,
	page,
	sort,
	openSlug,
	onSort,
	onOpen,
	onClear,
	hasLocked = false,
}: {
	/** Match mode: `people` are the matches in closeness order; each one's
	 * closeness and reason is looked up here. Name sorting is off. */
	matches?: ReadonlyMap<string, DirectoryMatch>;
	/** True when blurred locked rows follow, so an empty list is not "no matches". */
	hasLocked?: boolean;
	/** Everyone matching the filters, in display order. All of them are rendered so
	 * every person is in the server HTML; rows off the current page are `hidden`. */
	people: DirectoryPerson[];
	page: number;
	sort: DirectorySort;
	openSlug: string | null;
	onSort: () => void;
	onOpen: (slug: string) => void;
	onClear: () => void;
}) {
	const first = (page - 1) * DIRECTORY_PAGE_SIZE;
	const last = first + DIRECTORY_PAGE_SIZE;
	const matchMode = matches !== undefined;

	return (
		<div className="border-t border-border">
			<Table className="text-[13px] leading-[1.35] max-[759px]:block">
				<TableHeader className="max-[759px]:hidden">
					<TableRow className="hover:bg-transparent">
						{matchMode ? (
							<TableHead className={headClassName}>Match</TableHead>
						) : null}
						{matchMode ? (
							// Matches keep the server's order, best first: no name sort.
							<TableHead className={headClassName}>Name</TableHead>
						) : (
							<TableHead
								className={headClassName}
								aria-sort={sort === "name" ? "ascending" : "none"}
							>
								<button
									type="button"
									onClick={onSort}
									aria-label={
										sort === "name"
											? "Name, sorted A to Z. Switch to agenda order"
											: "Name. Sort A to Z"
									}
									className={cn(
										"inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
										sort === "name" && "text-foreground",
									)}
								>
									Name
									<AltArrowDownIcon
										size={12}
										className={sort === "name" ? "" : "opacity-40"}
									/>
								</button>
							</TableHead>
						)}
						<TableHead className={headClassName}>
							{matchMode ? "Role, company and why" : "Role and company"}
						</TableHead>
						<TableHead className={headClassName}>Type</TableHead>
						<TableHead className={headClassName}>At INMerge</TableHead>
						<TableHead className={headClassName}>LinkedIn</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody className="max-[759px]:block [&_tr:last-child]:border-b">
					{people.length > 0 ? (
						people.map((person, index) => (
							<PersonRow
								key={person.slug}
								person={person}
								match={matches?.get(person.slug)}
								hidden={index < first || index >= last}
								open={openSlug === person.slug}
								onOpen={onOpen}
							/>
						))
					) : hasLocked ? null : (
						<TableRow className="hover:bg-transparent max-[759px]:block">
							<TableCell
								colSpan={matchMode ? 6 : 5}
								className="px-4 py-10 text-center whitespace-normal text-muted-foreground max-[759px]:block"
							>
								{matchMode
									? "None of your matches fit these filters."
									: "No one matches these filters."}{" "}
								<button
									type="button"
									onClick={onClear}
									className="rounded-sm underline underline-offset-[3px] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
								>
									Clear filters
								</button>
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}

/** First, last and the pages around the current one; `null` marks a gap. */
function pageItems(page: number, pages: number): (number | null)[] {
	if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
	const keep = new Set([1, pages, page - 1, page, page + 1]);
	if (page <= 3) for (const n of [2, 3, 4]) keep.add(n);
	if (page >= pages - 2) for (const n of [pages - 3, pages - 2, pages - 1]) keep.add(n);
	const numbers = [...keep].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
	const items: (number | null)[] = [];
	for (const [index, number] of numbers.entries()) {
		if (index > 0 && number - numbers[index - 1] > 1) items.push(null);
		items.push(number);
	}
	return items;
}

export function PeopleTableFooter({
	shown,
	total,
	noun,
	page,
	pages,
	onPage,
}: {
	shown: number;
	total: number;
	/** Said after the total, e.g. "matches". */
	noun?: string;
	page: number;
	pages: number;
	onPage: (page: number) => void;
}) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 py-3">
			<p
				aria-live="polite"
				className="text-sm text-muted-foreground tabular-nums"
			>
				Showing <b className="font-semibold text-foreground">{shown}</b> of{" "}
				{total}
				{noun ? ` ${noun}` : null}
			</p>
			{pages > 1 ? (
				<nav aria-label="Pages" className="flex flex-wrap gap-1.5">
					{pageItems(page, pages).map((number, index) =>
						number === null ? (
							<span
								key={`gap-${index}`}
								aria-hidden="true"
								className="grid size-8 place-items-center text-[13px] text-muted-foreground"
							>
								…
							</span>
						) : (
							<Button
								key={number}
								type="button"
								variant="outline"
								size="icon-sm"
								aria-label={`Page ${number}`}
								aria-current={number === page ? "page" : undefined}
								onClick={() => onPage(number)}
								className={cn(
									"text-[13px] tabular-nums shadow-none",
									number === page &&
										"border-foreground bg-foreground text-background hover:bg-foreground",
								)}
							>
								{number}
							</Button>
						),
					)}
				</nav>
			) : null}
		</div>
	);
}

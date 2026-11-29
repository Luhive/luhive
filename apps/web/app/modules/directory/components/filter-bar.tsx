import {
	AltArrowDownIcon,
	CalendarIcon,
	CloseCircleIcon,
	LayersMinimalisticIcon,
	MagnifierIcon,
	UserIdIcon,
	UsersGroupRoundedIcon,
} from "@solar-icons/react/linear";
import { SparklesIcon } from "@solar-icons/react/bold-duotone";
import { Button } from "~/shared/components/ui/button";
import { Checkbox } from "~/shared/components/ui/checkbox";
import { Input } from "~/shared/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/shared/components/ui/popover";
import { cn } from "~/shared/lib/utils/cn";
import {
	ROLE_ICON,
	TYPE_ICON,
	type DirectoryIcon,
} from "~/modules/directory/components/directory-icons";
import type { ListFilterKey } from "~/modules/directory/model/directory-filters";
import type {
	DirectoryFilters,
	DirectoryPerson,
} from "~/modules/directory/model/directory.types";
import {
	DAY_LABEL,
	ROLE_LABEL,
	TYPE_LABEL,
} from "~/modules/directory/model/inmerge-2026-content";

type Option = { value: string; label: string; icon?: DirectoryIcon };

const tagClassName =
	"inline-flex items-center gap-1.5 rounded-full border border-border bg-background py-0.5 pr-2 pl-2.5 text-xs outline-none hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type FilterGroup = {
	key: ListFilterKey;
	label: string;
	icon: DirectoryIcon;
	options: Option[];
	counts: Record<string, number>;
};

function count(values: string[]): Record<string, number> {
	const counts: Record<string, number> = {};
	for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
	return counts;
}

/** Options and their counts. Counts are over everyone, not the current result. */
export function buildFilterGroups(people: DirectoryPerson[]): FilterGroup[] {
	const trackCounts = count(people.flatMap((person) => person.tracks));
	return [
		{
			key: "type",
			label: "Type",
			icon: UsersGroupRoundedIcon,
			options: Object.entries(TYPE_LABEL).map(([value, label]) => ({
				value,
				label,
				icon: TYPE_ICON[value as keyof typeof TYPE_ICON],
			})),
			counts: count(people.map((person) => person.type)),
		},
		{
			key: "role",
			label: "Role",
			icon: UserIdIcon,
			options: Object.entries(ROLE_LABEL).map(([value, label]) => ({
				value,
				label,
				icon: ROLE_ICON[value as keyof typeof ROLE_ICON],
			})),
			counts: count(people.flatMap((person) => person.roles)),
		},
		{
			key: "day",
			label: "Day",
			icon: CalendarIcon,
			options: Object.entries(DAY_LABEL).map(([value, label]) => ({
				value,
				label,
			})),
			counts: count(people.flatMap((person) => person.days)),
		},
		{
			key: "track",
			label: "Track",
			icon: LayersMinimalisticIcon,
			options: Object.keys(trackCounts)
				.sort((a, b) => a.localeCompare(b, "en"))
				.map((value) => ({ value, label: value })),
			counts: trackCounts,
		},
	];
}

function FilterDropdown({
	group,
	selected,
	onToggle,
}: {
	group: FilterGroup;
	selected: string[];
	onToggle: (value: string) => void;
}) {
	const Icon = group.icon;
	const single =
		selected.length === 1
			? group.options.find((option) => option.value === selected[0])
			: undefined;

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="outline"
					size="sm"
					aria-label={
						selected.length > 0
							? `${group.label}, ${selected.length} selected`
							: group.label
					}
					className={cn(
						"min-w-0 gap-1.5 px-3 text-[13px] font-medium shadow-none has-[>svg]:px-3 max-[759px]:w-full max-[759px]:justify-between max-[759px]:px-2.5 max-[759px]:has-[>svg]:px-2.5",
						selected.length > 0 && "border-foreground",
					)}
				>
					<Icon
						size={14}
						className="text-muted-foreground max-[759px]:hidden"
					/>
					{/* Phones keep the short group name and a count; the picked value shows in the tags below. */}
					<span className="truncate max-[759px]:hidden">
						{single ? single.label : group.label}
					</span>
					<span className="truncate min-[760px]:hidden">{group.label}</span>
					{selected.length > 0 ? (
						<span
							className={cn(
								"rounded-full bg-foreground px-1.5 text-[11px] leading-4 text-background tabular-nums",
								selected.length === 1 && "min-[760px]:hidden",
							)}
						>
							{selected.length}
						</span>
					) : null}
					<AltArrowDownIcon
						size={12}
						className={cn(
							"text-muted-foreground",
							selected.length > 0 && "max-[759px]:hidden",
						)}
					/>
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="max-h-80 w-auto max-w-[calc(100vw-2rem)] min-w-[220px] overflow-auto p-1.5"
			>
				<ul aria-label={group.label}>
					{group.options.map((option) => {
						const OptionIcon = option.icon;
						return (
							<li key={option.value}>
								<label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[13px] hover:bg-muted/60">
									<Checkbox
										checked={selected.includes(option.value)}
										onCheckedChange={() => onToggle(option.value)}
										className="shadow-none"
									/>
									{OptionIcon ? (
										<OptionIcon size={14} className="text-muted-foreground" />
									) : null}
									<span>{option.label}</span>
									<span className="ml-auto pl-3 text-xs text-muted-foreground tabular-nums">
										{group.counts[option.value] ?? 0}
									</span>
								</label>
							</li>
						);
					})}
				</ul>
			</PopoverContent>
		</Popover>
	);
}

export function FilterBar({
	groups,
	filters,
	query,
	onQueryChange,
	onToggle,
	onClear,
	matchTag,
}: {
	groups: FilterGroup[];
	filters: DirectoryFilters;
	/** The search field's live text; `filters.q` trails it by the debounce. */
	query: string;
	onQueryChange: (value: string) => void;
	onToggle: (key: ListFilterKey, value: string) => void;
	/** Clears everything, the match tag included. */
	onClear: () => void;
	/** Matchmaker results on: shown first among the active tags. */
	matchTag?: { label: string; onRemove: () => void };
}) {
	const active = groups.flatMap((group) =>
		filters[group.key].map((value) => ({
			key: group.key,
			value,
			label:
				group.options.find((option) => option.value === value)?.label ?? value,
		})),
	);

	return (
		<div className="grid gap-2.5">
			<div role="search" className="flex flex-wrap items-center gap-2">
				<div className="relative min-w-0 flex-[1_1_240px] max-[759px]:basis-full">
					<MagnifierIcon
						size={16}
						className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
					/>
					<Input
						type="search"
						value={query}
						onChange={(event) => onQueryChange(event.target.value)}
						placeholder="Search name, company or topic"
						aria-label="Search people"
						autoComplete="off"
						className="h-9 pl-9 shadow-none"
					/>
				</div>
				{/* One even row of four on phones; inline with the search from 760px. */}
				<div className="grid w-full grid-cols-4 gap-2 min-[760px]:contents">
					{groups.map((group) => (
						<FilterDropdown
							key={group.key}
							group={group}
							selected={filters[group.key]}
							onToggle={(value) => onToggle(group.key, value)}
						/>
					))}
				</div>
			</div>

			{active.length > 0 || matchTag ? (
				<div className="flex flex-wrap items-center gap-1.5">
					{matchTag ? (
						<button
							type="button"
							onClick={matchTag.onRemove}
							aria-label={`Remove ${matchTag.label}`}
							className={cn(tagClassName, "border-primary/40")}
						>
							<SparklesIcon size={13} className="text-primary" />
							{matchTag.label}
							<CloseCircleIcon size={13} className="text-muted-foreground" />
						</button>
					) : null}
					{active.map((tag) => (
						<button
							key={`${tag.key}:${tag.value}`}
							type="button"
							onClick={() => onToggle(tag.key, tag.value)}
							aria-label={`Remove ${tag.label}`}
							className={tagClassName}
						>
							{tag.label}
							<CloseCircleIcon size={13} className="text-muted-foreground" />
						</button>
					))}
					<button
						type="button"
						onClick={onClear}
						className="ml-1 rounded-sm text-[13px] text-muted-foreground underline underline-offset-[3px] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						Clear all
					</button>
				</div>
			) : null}
		</div>
	);
}

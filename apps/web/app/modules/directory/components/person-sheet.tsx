import { useRef } from "react";
import { ArrowRightUpIcon } from "@solar-icons/react/linear";
import {
	Sheet,
	SheetContent,
	SheetTitle,
} from "~/shared/components/ui/sheet";
import { MatchReason } from "~/modules/directory/components/match-reason";
import { LinkedinMark } from "~/modules/directory/components/directory-icons";
import {
	Initials,
	RolePills,
	TypePill,
} from "~/modules/directory/components/person-pills";
import type { DirectoryPerson } from "~/modules/directory/model/directory.types";
import {
	formatSessionStart,
	initials,
	linkedinUsername,
} from "~/modules/directory/model/inmerge-2026-content";

const sectionTitleClassName =
	"mb-1.5 text-xs font-semibold tracking-[0.05em] text-muted-foreground uppercase";

/** Right-side detail sheet. No footer actions: claim and remove are out of v1 on purpose. */
export function PersonSheet({
	person,
	matchReason = null,
	onClose,
}: {
	person: DirectoryPerson | null;
	/** Set when the open person is one of the viewer's matches. */
	matchReason?: string | null;
	onClose: () => void;
}) {
	// Keep the last person (and their reason) on screen while the sheet slides out.
	const lastPerson = useRef(person);
	const lastReason = useRef(matchReason);
	if (person) {
		lastPerson.current = person;
		lastReason.current = matchReason;
	}
	const shown = person ?? lastPerson.current;
	const reason = person ? matchReason : lastReason.current;

	return (
		<Sheet
			open={person !== null}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<SheetContent
				side="right"
				aria-describedby={undefined}
				onCloseAutoFocus={(event) => {
					// Focus goes back to the row that opened the sheet.
					const slug = lastPerson.current?.slug;
					const row = slug
						? document.querySelector<HTMLElement>(
								`[data-slug="${CSS.escape(slug)}"]`,
							)
						: null;
					if (row && !row.hidden) {
						event.preventDefault();
						row.focus();
					}
				}}
				className="w-full gap-0 sm:max-w-[440px]"
			>
				{shown ? (
					<div className="grid flex-1 content-start gap-4 overflow-y-auto px-6 pt-6 pb-6">
						{/* Right padding keeps the name clear of the sheet's own close button. */}
						<div className="flex items-center gap-3 pr-8">
							<Initials value={initials(shown.name)} size="lg" />
							<div className="min-w-0">
								<SheetTitle className="text-[19px] leading-tight tracking-[-0.01em]">
									{shown.name}
								</SheetTitle>
								<p className="text-[13.5px] text-muted-foreground">
									{shown.role}, {shown.company}
								</p>
							</div>
						</div>

						{reason ? (
							<section className="border-l-2 border-primary pl-3">
								<h3 className={sectionTitleClassName}>Why you should meet</h3>
								<p className="text-sm leading-[1.6]">
									<MatchReason text={reason} />
								</p>
							</section>
						) : null}

						<div className="flex flex-wrap gap-1">
							<TypePill type={shown.type} />
							<RolePills roles={shown.roles} />
						</div>

						{shown.linkedinUrl ? (
							<a
								href={shown.linkedinUrl}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`${linkedinUsername(shown.linkedinUrl)}, ${shown.name} on LinkedIn`}
								className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-sm text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
							>
								<LinkedinMark size={14} />
								<span className="truncate">
									{linkedinUsername(shown.linkedinUrl)}
								</span>
								<ArrowRightUpIcon size={12} className="shrink-0" />
							</a>
						) : null}

						<section>
							<h3 className={sectionTitleClassName}>About</h3>
							<p className="text-sm leading-[1.65]">
								{shown.bio || shown.summary}
							</p>
						</section>

						<section>
							<h3 className={sectionTitleClassName}>At INMerge</h3>
							{shown.sessions.length > 0 ? (
								<ul>
									{shown.sessions.map((session) => {
										const start = formatSessionStart(session.when);
										return (
											<li
												key={`${session.when}:${session.title}`}
												className="grid grid-cols-[52px_1fr] gap-2.5 border-t border-border py-2 text-[13.5px] first:border-t-0 first:pt-0"
											>
												<span className="text-[12.5px] leading-[1.35] text-muted-foreground tabular-nums">
													{start.day}
													<br />
													{start.time}
												</span>
												<div>
													<p className="leading-[1.35] font-semibold">
														{session.title}
													</p>
													<p className="text-[12.5px] text-muted-foreground">
														{[session.track, session.role]
															.filter(Boolean)
															.join(" · ")}
													</p>
												</div>
											</li>
										);
									})}
								</ul>
							) : (
								<p className="text-sm text-muted-foreground">
									No session on the agenda.
								</p>
							)}
						</section>

						{shown.sourceUrl ? (
							<a
								href={shown.sourceUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="w-fit rounded-sm text-[12.5px] text-muted-foreground underline underline-offset-[3px] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
							>
								Source: {shown.sourceLabel}
							</a>
						) : (
							<p className="text-[12.5px] text-muted-foreground">
								Source: {shown.sourceLabel}
							</p>
						)}
					</div>
				) : null}
			</SheetContent>
		</Sheet>
	);
}

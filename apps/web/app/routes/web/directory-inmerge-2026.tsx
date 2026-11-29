import { useState } from "react";
import {
	useLoaderData,
	type ShouldRevalidateFunction,
} from "react-router";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "~/shared/components/ui/accordion";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "~/shared/components/ui/breadcrumb";
import { DirectoryCta } from "~/modules/directory/components/directory-cta";
import { DirectoryPeople } from "~/modules/directory/components/directory-people";
import { Matchmaker } from "~/modules/directory/components/matchmaker";
import {
	FAQ,
	HEADING,
	PUBLISHED_ISO,
	PUBLISHED_LABEL,
	REMOVAL_EMAIL,
} from "~/modules/directory/model/inmerge-2026-content";
import type { DirectoryMatch } from "~/modules/directory/model/matchmaker.types";
import type { Inmerge2026LoaderData } from "~/modules/directory/server/inmerge-2026-loader.server";

export { loader } from "~/modules/directory/server/inmerge-2026-loader.server";
export { action } from "~/modules/directory/server/inmerge-2026-action.server";
export { meta } from "~/modules/directory/model/inmerge-2026-meta";

// Filters live in the query string but are applied in the browser, so a change
// to it never needs the loader again. Form posts (the matchmaker) still reload.
export const shouldRevalidate: ShouldRevalidateFunction = ({
	formMethod,
	defaultShouldRevalidate,
}) =>
	formMethod === undefined || formMethod === "GET"
		? false
		: defaultShouldRevalidate;

const proseClassName = "mx-auto w-full max-w-[680px]";

// Spec: docs/inmerge-2026-directory.md. A 680px reading column, with the filter
// bar and table at the full 1080px page width.
export default function Inmerge2026DirectoryPage() {
	const { people, lockedCount, viewer } = useLoaderData<Inmerge2026LoaderData>();
	// The matchmaker's latest results, shown by the people table as a filter.
	// Page state only: not in the URL, gone on reload.
	const [matches, setMatches] = useState<DirectoryMatch[] | null>(null);

	return (
		<div className="text-[15px] leading-[1.6] text-foreground">
			<header className={`${proseClassName} grid gap-5 pt-12 sm:pt-16`}>
				<div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-muted-foreground">
					<Breadcrumb>
						<BreadcrumbList className="gap-1.5 text-[13px] sm:gap-1.5">
							<BreadcrumbItem>Directory</BreadcrumbItem>
							<BreadcrumbSeparator>/</BreadcrumbSeparator>
							<BreadcrumbItem>
								<BreadcrumbPage className="text-muted-foreground">
									INMerge 2026
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
					<span aria-hidden="true">·</span>
					<time dateTime={PUBLISHED_ISO}>{PUBLISHED_LABEL}</time>
				</div>
				<h1 className="text-[clamp(28px,4.4vw,36px)] leading-[1.15] font-bold tracking-[-0.02em] text-balance">
					{HEADING}
				</h1>
			</header>

			<div className={proseClassName}>
				<Matchmaker viewer={viewer} people={people} onMatches={setMatches} />
			</div>

			<DirectoryPeople
				people={people}
				lockedCount={lockedCount}
				matches={matches}
				onClearMatches={() => setMatches(null)}
			/>

			<div className={proseClassName}>
				<section aria-labelledby="directory-faq" className="py-8">
					<h2
						id="directory-faq"
						className="mb-[18px] text-[22px] leading-tight font-bold tracking-[-0.015em]"
					>
						Questions
					</h2>
					<Accordion type="multiple" className="border-y border-border">
						{FAQ.map((item) => (
							<AccordionItem
								key={item.question}
								value={item.question}
								className="group"
							>
								<AccordionTrigger className="py-3.5 text-[15px] font-semibold hover:no-underline">
									{item.question}
								</AccordionTrigger>
								{/* Kept in the server HTML while closed, so crawlers can read the answers. */}
								<AccordionContent
									forceMount
									className="pb-3.5 text-[15px] leading-[1.6] text-muted-foreground group-data-[state=closed]:hidden"
								>
									{item.answer}
								</AccordionContent>
							</AccordionItem>
						))}
					</Accordion>
				</section>
			</div>

			<DirectoryCta />

			<p className="mx-auto mt-8 max-w-[680px] text-center text-[13px] leading-relaxed text-muted-foreground">
				Not affiliated with or endorsed by INMerge. To change or remove your
				entry, email{" "}
				<a
					href={`mailto:${REMOVAL_EMAIL}`}
					className="rounded-sm underline underline-offset-[3px] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					{REMOVAL_EMAIL}
				</a>
				.
			</p>
		</div>
	);
}

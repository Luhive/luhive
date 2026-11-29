import { useId } from "react";
import { Link } from "react-router";
import { Button } from "~/shared/components/ui/button";
import { Routes } from "~/shared/lib/routing/routes";

const SPARKLE =
	"M0 -8C1 -2 2 -1 8 0C2 1 1 2 0 8C-1 2 -2 1 -8 0C-2 -1 -1 -2 0 -8Z";

/** An event ticket: title bars, three attendees, a barcode stub. */
function Ticket({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 220 120" fill="none" className={className}>
			<path
				d="M12 0H142a8 8 0 0 0 16 0H208a12 12 0 0 1 12 12V108a12 12 0 0 1-12 12H158a8 8 0 0 0-16 0H12a12 12 0 0 1-12-12V12A12 12 0 0 1 12 0Z"
				fill="#FFFFFF"
			/>
			<path
				d="M150 16V104"
				stroke="#E6E6E6"
				strokeWidth="2"
				strokeDasharray="4 6"
				strokeLinecap="round"
			/>
			<rect x="20" y="22" width="54" height="10" rx="5" fill="var(--primary)" />
			<rect x="20" y="44" width="104" height="10" rx="5" fill="#242424" />
			<rect x="20" y="62" width="72" height="8" rx="4" fill="#DCDCDC" />
			<g stroke="#FFFFFF" strokeWidth="2.5">
				<circle cx="30" cy="94" r="10" fill="#FFD3BD" />
				<circle cx="46" cy="94" r="10" fill="#FFAE85" />
				<circle cx="62" cy="94" r="10" fill="var(--primary)" />
			</g>
			<rect x="80" y="90" width="34" height="8" rx="4" fill="#EDEDED" />
			<g fill="#242424">
				<rect x="168" y="30" width="3" height="60" rx="1" />
				<rect x="174" y="30" width="6" height="60" rx="1" />
				<rect x="183" y="30" width="2" height="60" rx="1" />
				<rect x="188" y="30" width="5" height="60" rx="1" />
				<rect x="196" y="30" width="2" height="60" rx="1" />
				<rect x="201" y="30" width="4" height="60" rx="1" />
			</g>
		</svg>
	);
}

/** A tear-off calendar page. */
function CalendarPage({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 150 164" fill="none" className={className}>
			<rect x="10" y="26" width="140" height="138" rx="22" fill="#FFE3D3" />
			<rect y="14" width="142" height="142" rx="22" fill="#FFFFFF" />
			<path
				d="M0 36a22 22 0 0 1 22-22h98a22 22 0 0 1 22 22v22H0V36Z"
				fill="var(--primary)"
			/>
			<rect x="34" width="9" height="30" rx="4.5" fill="#242424" />
			<rect x="99" width="9" height="30" rx="4.5" fill="#242424" />
			<text
				x="71"
				y="48"
				textAnchor="middle"
				fontSize="15"
				fontWeight="700"
				letterSpacing="3"
				fill="#FFFFFF"
			>
				NOV
			</text>
			<text
				x="71"
				y="122"
				textAnchor="middle"
				fontSize="60"
				fontWeight="700"
				letterSpacing="-2"
				fill="#242424"
			>
				30
			</text>
			<rect x="46" y="136" width="50" height="6" rx="3" fill="#EDEDED" />
		</svg>
	);
}

/**
 * Closing panel of a directory page: a soft orange card with a dotted backdrop,
 * a ticket and a calendar page leaning in from the corners, and one action.
 * The artwork is decoration only and is hidden from assistive tech.
 */
export function DirectoryCta() {
	const dotsId = useId();

	return (
		<section className="relative isolate mt-4 overflow-hidden rounded-[28px] bg-primary/10 px-6 py-14 text-center sm:py-20">
			<div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
				{/* Dotted backdrop, fading out behind the text. */}
				<svg className="absolute inset-0 size-full text-primary/25 [mask-image:radial-gradient(ellipse_at_center,transparent_35%,black_100%)]">
					<defs>
						<pattern
							id={dotsId}
							width="22"
							height="22"
							patternUnits="userSpaceOnUse"
						>
							<circle cx="2" cy="2" r="1.4" fill="currentColor" />
						</pattern>
					</defs>
					<rect width="100%" height="100%" fill={`url(#${dotsId})`} />
				</svg>

				{/* Soft glows in two corners. */}
				<div className="absolute -top-24 -left-16 size-72 rounded-full bg-primary/15 blur-3xl" />
				<div className="absolute -right-16 -bottom-28 size-80 rounded-full bg-primary/20 blur-3xl" />

				{/* Sparkles and rings. */}
				<svg className="absolute inset-0 size-full overflow-visible">
					<g fill="var(--primary)">
						<path d={SPARKLE} transform="translate(64 44) scale(1.5)" />
						<path
							d={SPARKLE}
							transform="translate(120 84) scale(0.7)"
							opacity="0.6"
						/>
					</g>
					<svg x="100%" y="100%" className="overflow-visible">
						<g fill="var(--primary)">
							<path d={SPARKLE} transform="translate(-70 -50) scale(1.3)" />
							<path
								d={SPARKLE}
								transform="translate(-124 -92) scale(0.65)"
								opacity="0.6"
							/>
						</g>
					</svg>
					<svg x="100%" className="overflow-visible">
						<circle
							cx="-96"
							cy="52"
							r="7"
							fill="none"
							stroke="var(--primary)"
							strokeWidth="2.5"
							opacity="0.5"
						/>
					</svg>
					<svg y="100%" className="overflow-visible">
						<circle
							cx="84"
							cy="-40"
							r="5"
							fill="none"
							stroke="var(--primary)"
							strokeWidth="2.5"
							opacity="0.5"
						/>
					</svg>
				</svg>

				{/* Small in the corners on phones, larger beside the text from lg up. */}
				<Ticket className="absolute bottom-2 -left-3 w-[84px] -rotate-12 drop-shadow-[0_8px_16px_rgba(255,109,35,0.2)] sm:bottom-6 sm:w-[130px] lg:bottom-10 lg:-left-5 lg:w-[230px] lg:drop-shadow-[0_14px_24px_rgba(255,109,35,0.22)]" />
				<CalendarPage className="absolute top-3 right-3 w-[50px] rotate-[9deg] drop-shadow-[0_8px_16px_rgba(255,109,35,0.2)] sm:top-6 sm:right-6 sm:w-[80px] lg:top-1/2 lg:right-12 lg:w-[132px] lg:-translate-y-1/2 lg:drop-shadow-[0_14px_24px_rgba(255,109,35,0.22)]" />
			</div>

			<h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em] text-balance sm:text-[34px]">
				Running an event in Baku?
			</h2>
			<p className="mx-auto mt-3 max-w-[440px] text-base text-foreground/75">
				Publish it on Luhive and reach people who come to events like this one.
			</p>
			<Button asChild size="lg" className="mt-7 font-semibold">
				<Link to={Routes.createCommunity}>Create a community</Link>
			</Button>
		</section>
	);
}

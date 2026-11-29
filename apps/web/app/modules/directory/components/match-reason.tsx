import { Fragment } from "react";

/** `**bold**` or `*italic*`, the only two marks a match reason may carry. */
const MARK = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;

/**
 * A match reason with its key phrases marked. The text comes from a model, so
 * it is never treated as HTML: only bold and italic are recognised, and any
 * other asterisk is dropped rather than shown.
 */
export function MatchReason({ text }: { text: string }) {
	return (
		<>
			{text.split(MARK).map((part, index) => {
				if (/^\*\*[^*]+\*\*$/.test(part)) {
					return (
						<strong key={index} className="font-semibold text-foreground">
							{part.slice(2, -2)}
						</strong>
					);
				}
				if (/^\*[^*]+\*$/.test(part)) {
					return <em key={index}>{part.slice(1, -1)}</em>;
				}
				return <Fragment key={index}>{part.replace(/\*/g, "")}</Fragment>;
			})}
		</>
	);
}

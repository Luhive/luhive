import { FAQ, PAGE_PATH } from "~/modules/directory/model/inmerge-2026-content";

const SITE_URL = "https://luhive.com";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/inmerge-2026-directory.png`;
const OG_IMAGE_ALT = "Who's at INMerge 2026: speakers, investors and founders";

const TITLE =
	"Who's at INMerge 2026: Speakers, Investors and Founders | Luhive";
const DESCRIPTION =
	"Who is at INMerge 2026 in Baku, 29 November to 1 December: speakers, investors and founders with their sessions, roles, companies and LinkedIn.";

/**
 * FAQPage only, mirroring the visible FAQ word for word. Deliberately no Person
 * nodes for the people listed and no Event node for INMerge: neither is ours to mark up.
 */
const STRUCTURED_DATA = {
	"@context": "https://schema.org",
	"@type": "FAQPage",
	"@id": `${PAGE_URL}#faq`,
	mainEntity: FAQ.map((item) => ({
		"@type": "Question",
		name: item.question,
		acceptedAnswer: { "@type": "Answer", text: item.answer },
	})),
};

export function meta() {
	return [
		{ title: TITLE },
		{ name: "description", content: DESCRIPTION },
		{
			name: "robots",
			content:
				"index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
		},
		{ name: "author", content: "Luhive" },
		{ name: "theme-color", content: "#FF6D23" },
		// Filtered URLs (?type=investor) keep the bare URL as canonical.
		{ tagName: "link", rel: "canonical", href: PAGE_URL },

		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "Luhive" },
		{ property: "og:locale", content: "en_US" },
		{ property: "og:url", content: PAGE_URL },
		{ property: "og:title", content: TITLE },
		{ property: "og:description", content: DESCRIPTION },
		{ property: "og:image", content: OG_IMAGE_URL },
		{ property: "og:image:type", content: "image/png" },
		{ property: "og:image:width", content: "1200" },
		{ property: "og:image:height", content: "630" },
		{ property: "og:image:alt", content: OG_IMAGE_ALT },

		{ name: "twitter:card", content: "summary_large_image" },
		{ name: "twitter:site", content: "@luhive_" },
		{ name: "twitter:title", content: TITLE },
		{ name: "twitter:description", content: DESCRIPTION },
		{ name: "twitter:image", content: OG_IMAGE_URL },
		{ name: "twitter:image:alt", content: OG_IMAGE_ALT },

		{ "script:ld+json": STRUCTURED_DATA },
	];
}

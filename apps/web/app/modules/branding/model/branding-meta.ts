import {
  BOILERPLATE,
  BRAND_ZIP,
  ICON_ASSETS,
  LOGO_ASSETS,
  MARK_ASSETS,
} from "~/modules/branding/model/branding-content";

const SITE_URL = "https://luhive.com";
const PAGE_URL = `${SITE_URL}/branding`;
const OG_IMAGE_URL = `${SITE_URL}/og/branding.png`;
const LOGO_URL = `${SITE_URL}/brand/luhive-logo.png`;

const TITLE = "Luhive Logo & Brand Assets – Download SVG, PNG and Brand Guidelines";
const DESCRIPTION =
  "Download the official Luhive logo, mark and app icon in SVG and PNG. Brand colours, fonts and usage guidelines for press, partners and communities.";
const OG_ALT = "Luhive logo in white on the Luhive orange background";

const ALL_ASSETS = [...LOGO_ASSETS, ...MARK_ASSETS, ...ICON_ASSETS];

/**
 * Structured data for /branding. The Organization node carries the official logo
 * (what Google shows in the knowledge panel), and each downloadable file is an
 * ImageObject so image search can match "Luhive logo" to the real files.
 */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Luhive",
      url: SITE_URL,
      description: BOILERPLATE,
      logo: { "@type": "ImageObject", "@id": `${PAGE_URL}#logo`, url: LOGO_URL, width: 1880, height: 380, caption: "Luhive logo" },
      image: { "@id": `${PAGE_URL}#logo` },
      sameAs: [
        "https://www.linkedin.com/company/luhive",
        "https://twitter.com/luhive_",
        "https://www.instagram.com/luhivecom/",
        "https://t.me/luhive",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Luhive",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE_URL, width: 1200, height: 630 },
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      mainEntity: { "@id": `${PAGE_URL}#assets` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Luhive", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Brand assets", item: PAGE_URL },
      ],
    },
    {
      "@type": "ImageGallery",
      "@id": `${PAGE_URL}#assets`,
      name: "Luhive logos and brand assets",
      url: PAGE_URL,
      isPartOf: { "@id": `${PAGE_URL}#webpage` },
      associatedMedia: [
        ...ALL_ASSETS.map((a) => {
          const [width, height] = a.pngSize.split(" × ").map(Number);
          return {
            "@type": "ImageObject",
            name: `Luhive ${a.name.toLowerCase()}`,
            description: `Official Luhive ${a.name.toLowerCase()}. ${a.useOn}.`,
            contentUrl: `${SITE_URL}${a.file}.png`,
            encodingFormat: "image/png",
            width,
            height,
            creator: { "@id": `${SITE_URL}/#organization` },
            copyrightHolder: { "@id": `${SITE_URL}/#organization` },
          };
        }),
        {
          "@type": "DataDownload",
          name: "Luhive brand assets (ZIP)",
          contentUrl: `${SITE_URL}${BRAND_ZIP}`,
          encodingFormat: "application/zip",
        },
      ],
    },
  ],
};

export function meta() {
  return [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    {
      name: "keywords",
      content:
        "Luhive logo, Luhive brand assets, Luhive press kit, Luhive media kit, Luhive brand guidelines, Luhive logo SVG, Luhive logo PNG",
    },
    {
      name: "robots",
      content: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    },
    { name: "author", content: "Luhive" },
    { name: "theme-color", content: "#FF6D23" },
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
    { property: "og:image:alt", content: OG_ALT },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@luhive_" },
    { name: "twitter:title", content: TITLE },
    { name: "twitter:description", content: DESCRIPTION },
    { name: "twitter:image", content: OG_IMAGE_URL },
    { name: "twitter:image:alt", content: OG_ALT },

    { "script:ld+json": STRUCTURED_DATA },
  ];
}

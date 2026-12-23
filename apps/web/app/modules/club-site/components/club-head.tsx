import type { ClubBrand } from "~/modules/club-site/model/club-site.types";

const SMOOTH_ANCHOR_CSS =
  "@media (prefers-reduced-motion:no-preference){html:has(#inside){scroll-behavior:smooth}}";

/** Tab icon, fonts and colours for every page on a club address. Goes after the app's own styles. */
export function ClubHead({ brand }: { brand: ClubBrand }) {
  return (
    <>
      {brand.logoUrl && (
        <>
          <link rel="icon" href={brand.logoUrl} />
          <link rel="apple-touch-icon" href={brand.logoUrl} />
        </>
      )}
      <link rel="stylesheet" href={brand.fontsUrl} />
      <style dangerouslySetInnerHTML={{ __html: brand.themeCss }} />
      <style dangerouslySetInnerHTML={{ __html: SMOOTH_ANCHOR_CSS }} />
    </>
  );
}

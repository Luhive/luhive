import type { ClubBrand } from "~/modules/club-site/model/club-site.types";

/** Fonts and colours for every page on a club address. Goes after the app's own styles. */
export function ClubHead({ brand }: { brand: ClubBrand }) {
  return (
    <>
      <link rel="stylesheet" href={brand.fontsUrl} />
      <style dangerouslySetInnerHTML={{ __html: brand.themeCss }} />
    </>
  );
}

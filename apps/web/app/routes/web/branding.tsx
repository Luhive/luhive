import "~/shared/lib/i18n";

export { meta } from "~/modules/branding/model/branding-meta";

import { LandingNavbar } from "~/modules/landing/components/landing-navbar";
import { LandingFooter } from "~/modules/landing/components/landing-footer";
import {
  AssetCard,
  BrandHero,
  BrandNav,
  ClearSpaceSection,
  ColorsSection,
  LogoStage,
  MisuseSection,
  NamingSection,
  PressSection,
  Section,
  TypographySection,
} from "~/modules/branding/components/branding-sections";
import { ICON_ASSETS, MARK_ASSETS } from "~/modules/branding/model/branding-content";

// Structure follows the brand pages of Linear, Vercel, Supabase, PostHog and Resend:
// one ZIP up top, naming before logos, each file as SVG + PNG, backgrounds that show
// where a variant belongs, then colours, type and don'ts.
export default function BrandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F4F1]">
      <LandingNavbar sectionBase="/?home" trackActiveSection={false} />

      <BrandHero />

      <BrandNav variant="bar" />

      <div className="mx-auto grid w-[90vw] gap-12 pt-10 pb-28 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-16 lg:pt-24 2xl:w-[76rem]">
        <BrandNav variant="side" />

        <main className="flex min-w-0 flex-col gap-20 md:gap-28">
          <Section id="naming" title="Naming">
            <NamingSection />
          </Section>

          <Section
            id="logo"
            title="Logo"
            intro="The mark and the wordmark together. Use it whenever there is room, and pick the version by the background it sits on."
          >
            <LogoStage />
          </Section>

          <Section
            id="mark"
            title="Mark & app icon"
            intro="The smiling mark stands for the people in a community. Use it alone where the full logo won't fit: favicons, avatars, stickers."
          >
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
              {[...MARK_ASSETS, ...ICON_ASSETS].map((a) => (
                <AssetCard key={a.id} asset={a} />
              ))}
            </div>
          </Section>

          <Section id="clear-space" title="Clear space & size">
            <ClearSpaceSection />
          </Section>

          <Section id="colours" title="Colours" intro="Click a colour to copy its HEX code.">
            <ColorsSection />
          </Section>

          <Section id="typography" title="Typography" intro="Both fonts are free and support Azerbaijani letters.">
            <TypographySection />
          </Section>

          <Section id="misuse" title="Please don't" intro="Keep the logo exactly as it is in the files.">
            <MisuseSection />
          </Section>

          <Section
            id="press"
            title="Press & contact"
            intro="Using our logo doesn't imply a partnership or endorsement. Please don't use it in your own product names."
          >
            <PressSection />
          </Section>
        </main>
      </div>

      <LandingFooter />
    </div>
  );
}

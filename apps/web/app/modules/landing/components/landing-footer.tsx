import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';

import * as LandingAnalytics from '~/modules/landing/utils/landing-analytics';
import { FooterLanguageMenu } from '~/shared/components/footer-language-menu';
import { Routes } from '~/shared/lib/routing/routes';

const LINK_ALI_ALIYEV = 'https://www.linkedin.com/in/alyaliyev/';
const LINK_NILUFAR_SAFARLI = 'https://www.linkedin.com/in/nilufarsafarli/';

const LINK_LINKEDIN_SOCIAL = 'https://www.linkedin.com/company/luhive';

function externalTabProps(href: string) {
  if (!href.startsWith('http')) {
    return {};
  }
  return { target: '_blank' as const, rel: 'noopener noreferrer' as const };
}

function FooterExternalArrowIcon() {
  return (
    <HugeiconsIcon
      icon={ArrowUpRight01Icon}
      size={24}
      color="currentColor"
      strokeWidth={1.5}
      className="shrink-0"
      aria-hidden
    />
  );
}

const footerFounderLinkClassName =
  'inline-flex items-center gap-1.5 text-[0.9375rem] leading-5 font-normal text-foreground underline decoration-foreground underline-offset-[0.2em]';

const footerColumnTitleClassName =
  'mb-5 text-[0.9em] leading-4 font-semibold text-[#737373]';

function FooterFoundersColumn() {
  return (
    <div className="min-w-0">
      <p className={footerColumnTitleClassName}>Meet the Founders</p>
      <ul className="flex flex-col gap-4">
        <li>
          <a
            href={LINK_ALI_ALIYEV}
            {...externalTabProps(LINK_ALI_ALIYEV)}
            className={footerFounderLinkClassName}
          >
            Ali Aliyev
            <FooterExternalArrowIcon />
          </a>
        </li>
        <li>
          <a
            href={LINK_NILUFAR_SAFARLI}
            {...externalTabProps(LINK_NILUFAR_SAFARLI)}
            className={footerFounderLinkClassName}
          >
            Nilufar Safarli
            <FooterExternalArrowIcon />
          </a>
        </li>
      </ul>
    </div>
  );
}

function FooterSocialsColumn() {
  return (
    <div className="shrink-0">
      <p className={footerColumnTitleClassName}>Socials</p>
      <a
        href={LINK_LINKEDIN_SOCIAL}
        target="_blank"
        rel="noopener noreferrer"
        className={footerFounderLinkClassName}
        onClick={() => LandingAnalytics.trackSocialLinkClicked('linkedin')}
      >
        LinkedIn
        <FooterExternalArrowIcon />
      </a>
    </div>
  );
}

function FooterResourcesColumn() {
  const { t, i18n } = useTranslation('landing');
  return (
    <div className="min-w-0">
      <p className={footerColumnTitleClassName}>Resources</p>
      <ul className="flex flex-col gap-4">
        <li>
          <Link
            to={Routes.blog.list(i18n.language === 'az' ? 'az' : 'en')}
            className={footerFounderLinkClassName}
          >
            {t('footer.eventRecaps')}
          </Link>
        </li>
        <li>
          <Link to={`${Routes.landing}#faqs`} className={footerFounderLinkClassName}>
            FAQ
          </Link>
        </li>
      </ul>
    </div>
  );
}

function FooterFreeToolsColumn() {
  return (
    <div className="min-w-0">
      <p className={footerColumnTitleClassName}>Free Tools</p>
      {/* Plain anchor, not Link: /tools/* is a proxied Next.js app outside the router. */}
      <a
        href="/tools/ics-generator"
        onClick={() => LandingAnalytics.trackToolClicked('ics_generator')}
        className={footerFounderLinkClassName}
      >
        Free ICS File Generator
      </a>
    </div>
  );
}

function FooterDirectoriesColumn() {
  return (
    <div className="min-w-0">
      <p className={footerColumnTitleClassName}>Directories</p>
      <Link to="/directory/inmerge-2026" className={footerFounderLinkClassName}>
        INMerge 2026 directory
      </Link>
    </div>
  );
}

function FooterColumns({ className }: { className: string }) {
  return (
    <div className={className}>
      <FooterFoundersColumn />
      <FooterSocialsColumn />
      <FooterResourcesColumn />
      <FooterFreeToolsColumn />
      <FooterDirectoriesColumn />
    </div>
  );
}

function FooterLogoWordmark() {
  return (
    <img
      src="/landing/DesktopLogo.svg"
      alt="Luhive"
      className="h-5 w-auto shrink-0 object-contain"
      width={94}
      height={19}
    />
  );
}

function FooterLegalLinks() {
  return (
    <>
      <Link
        to="/privacy-policy"
        className="text-[0.8125rem] leading-4 font-normal text-[#737373] underline decoration-[#737373] underline-offset-[0.2em]"
      >
        Privacy Policy
      </Link>
      <Link
        to="/terms-of-service"
        className="text-[0.8125rem] leading-4 font-normal text-[#737373] underline decoration-[#737373] underline-offset-[0.2em]"
      >
        Terms of Service
      </Link>
      <Link
        to="/branding"
        className="text-[0.8125rem] leading-4 font-normal text-[#737373] underline decoration-[#737373] underline-offset-[0.2em]"
      >
        Brand assets
      </Link>
    </>
  );
}

export function LandingFooter() {
  return (
    <footer id="contact" className="bg-[#F6F4F1]">
      <div className="mx-auto w-[90vw] border-t border-[#E5E5E5] 2xl:w-[90rem]">
        <div className="md:hidden pb-12 pt-10">
          <div className="mb-12 flex flex-col gap-[44px]">
            <h2 className="text-[2.125rem] font-extrabold leading-[1.3] tracking-[-0.02em] text-foreground [font-family:var(--font-sans),ui-sans-serif,system-ui,sans-serif]">
              <span className="block">
                Stop Organising.
                <br />
                Start Growing.
              </span>
            </h2>

            <FooterColumns className="grid w-full grid-cols-2 items-start gap-x-8 gap-y-10" />
          </div>

          <div className="flex w-full flex-col gap-8">
            <div className="flex w-full items-center justify-between gap-4">
              <FooterLogoWordmark />
              <FooterLanguageMenu
                compactLabels
                comfortableTouch
                className="border-black bg-[#F6F4F1] hover:bg-[#f1eeeb] data-[state=open]:bg-[#f1eeeb] active:bg-[#ece8e3]"
              />
            </div>
            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <FooterLegalLinks />
            </nav>
          </div>
        </div>

        <div className="hidden md:block pb-16 pt-16">
          <div className="mb-40 flex items-start justify-between gap-12 lg:gap-16">
            <h2 className="text-[3.25rem] font-extrabold leading-[1.4] tracking-[-0.02em] text-foreground [font-family:var(--font-sans),ui-sans-serif,system-ui,sans-serif]">
              <span className="block">
                Stop Organising.
                <br />
                Start Growing.
              </span>
            </h2>

            <FooterColumns className="grid grid-cols-2 gap-x-12 gap-y-10 lg:shrink-0 lg:grid-cols-3 lg:gap-x-16 lg:gap-y-12" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-3">
            <div className="flex min-w-0 flex-wrap items-center gap-x-12 gap-y-3">
              <FooterLogoWordmark />
              <nav className="flex flex-wrap items-center gap-x-10 gap-y-1">
                <FooterLegalLinks />
              </nav>
            </div>
            <FooterLanguageMenu className="border-black bg-[#F6F4F1] hover:bg-[#f1eeeb] data-[state=open]:bg-[#f1eeeb]" />
          </div>
        </div>
      </div>
    </footer>
  );
}

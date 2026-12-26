import { Link, useLocation } from "react-router";
import { Instagram, Linkedin, Mail } from "lucide-react";
import { useCalBookingUrl } from "~/shared/hooks/use-cal-booking-url";
import { Routes } from "~/shared/lib/routing/routes";
import { safeAreaGutterClassName } from "~/modules/hub/components/hub-grid-layout";
import { PAGE_PATH as INMERGE_DIRECTORY_PATH } from "~/modules/directory/model/inmerge-2026-content";
import luhiveMark from "~/assets/images/hub/luhive-mark.svg";

const SOCIAL_LINKS = [
  { href: "https://www.instagram.com/luhivecom/", label: "Luhive on Instagram", Icon: Instagram },
  { href: "https://www.linkedin.com/company/luhive", label: "Luhive on LinkedIn", Icon: Linkedin },
  { href: "mailto:team@luhive.com", label: "Email Luhive", Icon: Mail },
] as const;

const linkClassName =
  "rounded-md text-[#8c8e9a] transition-colors duration-150 ease-standard hover:text-[#111] outline-none focus-visible:ring-2 focus-visible:ring-[#111]/15";

type HubFooterProps = {
  /** Width and gutters, so the footer lines up with the page content above. */
  widthClassName?: string;
};

export function HubFooter({
  widthClassName = `max-w-[1040px] ${safeAreaGutterClassName}`,
}: HubFooterProps) {
  const bookingUrl = useCalBookingUrl();
  // Readers of the Azerbaijani blog stay in it.
  const blogLanguage = useLocation().pathname.startsWith("/az/") ? "az" : "en";

  return (
    <footer className={`hub-touch-surface mx-auto w-full font-inter antialiased ${widthClassName}`}>
      {/* On phones the logo and the social links share the first row, with the pages in two columns below. */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 border-t border-[#ededed] pb-8 pt-5 sm:flex sm:flex-wrap">
        <Link
          to={Routes.landing}
          aria-label="Luhive home"
          className="justify-self-start rounded-md opacity-80 transition-opacity duration-150 ease-standard hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-[#111]/15"
        >
          <span className="relative block size-4">
            <img
              src={luhiveMark}
              alt=""
              width={20.1412}
              height={20.1412}
              className="absolute left-0 top-0 block max-w-none origin-top-left scale-[0.8]"
            />
          </span>
        </Link>
        <div className="order-last col-span-2 grid grid-cols-[auto_auto] justify-start gap-x-8 text-[14px] leading-none max-sm:[&>a]:py-2.5 sm:order-none sm:mr-auto sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2">
          <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            Meet with founder
          </a>
          <Link to={`${Routes.landing}#pricing`} className={linkClassName}>
            Pricing
          </Link>
          <Link to={Routes.blog.list(blogLanguage)} className={linkClassName}>
            Event recaps
          </Link>
          <Link to={INMERGE_DIRECTORY_PATH} className={linkClassName}>
            INMerge 2026 directory
          </Link>
          <a href="#" className={linkClassName}>
            Help
          </a>
        </div>

        <div className="-mr-2 flex items-center">
          {SOCIAL_LINKS.map(({ href, label, Icon }) => (
            <a
              key={href}
              href={href}
              aria-label={label}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`flex size-8 items-center justify-center ${linkClassName}`}
            >
              <Icon className="size-4" strokeWidth={1.75} aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

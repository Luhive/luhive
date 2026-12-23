import { InstagramIcon, WhatsappIcon } from "~/modules/club-site/components/club-icons";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";

const focusClassName =
  "outline-offset-3 focus-visible:outline-2 focus-visible:outline-(--club-primary)";

export function ClubFooter({ brand }: { brand: ClubBrand }) {
  const { instagram, whatsapp } = brand.socialLinks;

  return (
    <footer className="mt-18 pb-8 pt-6 font-inter leading-[1.4] text-(--club-ink) antialiased min-[760px]:mt-26">
      <div className="mx-auto flex w-[min(1120px,100%-40px)] items-center justify-between border-t border-(--club-line) pt-5.5">
        <div className="flex gap-5">
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={focusClassName}>
              <InstagramIcon className="size-5" />
            </a>
          )}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp group" className={focusClassName}>
              <WhatsappIcon className="size-5" outlineOnly />
            </a>
          )}
        </div>
        <a
          href="https://luhive.com"
          target="_blank"
          rel="noopener"
          className={`flex items-center gap-1.5 text-[14px] ${focusClassName}`}
        >
          Powered by{" "}
          <b className="flex items-center gap-1 font-geologica font-semibold tracking-[-0.03em]">
            <span aria-hidden className="mx-px size-3 rounded-full bg-[#FF6D23]" />
            Luhive
          </b>
        </a>
      </div>
    </footer>
  );
}

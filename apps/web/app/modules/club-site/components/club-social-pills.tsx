import { InstagramIcon, WhatsappIcon } from "~/modules/club-site/components/club-icons";
import type { ClubSocialLinks } from "~/modules/club-site/model/club-content";

const pillClassName =
  "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-white/75 pl-3.5 pr-4 text-[14px] font-medium outline-offset-3 transition-[background-color] duration-150 ease-[ease] motion-reduce:transition-none hover:bg-white focus-visible:outline-2 focus-visible:outline-(--club-primary)";

export function ClubSocialPills({ links }: { links: ClubSocialLinks }) {
  if (!links.whatsapp && !links.instagram) return null;
  return (
    <div className="flex flex-wrap gap-2.5">
      {links.whatsapp && (
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={pillClassName}>
          <WhatsappIcon className="size-4.5 text-[#25A244]" strokeWidth={2} />
          WhatsApp group
        </a>
      )}
      {links.instagram && (
        <a href={links.instagram} target="_blank" rel="noopener noreferrer" className={pillClassName}>
          <InstagramIcon className="size-4.5 text-[#D62976]" strokeWidth={2} />
          Instagram
        </a>
      )}
    </div>
  );
}

import { ClubValueIcon } from "~/modules/club-site/components/club-icons";
import type { ClubValue } from "~/modules/club-site/model/club-content";

export function ClubValues({ values }: { values: ClubValue[] }) {
  if (values.length === 0) return null;
  return (
    <section
      aria-label="About the club"
      className="mx-auto grid w-[min(1120px,100%-40px)] grid-cols-3 pt-16 max-[760px]:grid-cols-1 max-[760px]:gap-7"
    >
      {values.map((value) => (
        <div
          key={value.title}
          className="border-l-[1.5px] border-(--club-line) pl-8 pr-6 max-[760px]:pl-5"
        >
          <h2 className="flex items-center gap-3 text-lg font-semibold leading-snug tracking-[-0.01em]">
            <ClubValueIcon icon={value.icon} className="size-6 shrink-0 text-(--club-primary)" />
            {value.title}
          </h2>
          <p className="mt-3.5 text-base leading-[1.55] text-(--club-muted)">{value.text}</p>
        </div>
      ))}
    </section>
  );
}

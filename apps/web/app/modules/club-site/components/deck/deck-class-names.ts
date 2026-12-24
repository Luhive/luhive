export const focusClassName =
  "outline-offset-4 focus-visible:outline-3 focus-visible:outline-(--club-primary)";

const pressClassName =
  "transition-[scale,background-color,color] duration-160 ease-out-strong active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";

const whiteButtonClassName =
  "bg-white text-(--club-ink) shadow-[0_1px_3px_rgba(23,24,26,0.14)] hover:bg-(--club-ink) hover:text-white";

const pillShapeClassName = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium ${focusClassName} ${pressClassName}`;

export const pillClassName = `${pillShapeClassName} min-h-13 bg-(--club-ink) px-7 text-[17px] text-white hover:bg-(--club-primary)`;
export const quietPillClassName = `${pillShapeClassName} ${whiteButtonClassName} min-h-13 px-7 text-[17px]`;
export const smallPillClassName = `${pillShapeClassName} ${whiteButtonClassName} min-h-11.5 px-5 text-[16px] max-[860px]:px-4 max-[860px]:text-[15px]`;

export const roundButtonClassName = `inline-flex size-13 shrink-0 items-center justify-center rounded-full ${whiteButtonClassName} ${focusClassName} ${pressClassName}`;

/** Beside a pill, with the same height. */
export const textLinkClassName = `inline-flex min-h-13 items-center rounded-full px-3 text-[17px] font-medium hover:text-(--club-primary) ${focusClassName} ${pressClassName}`;

export const navLinkClassName = `inline-flex min-h-11.5 items-center rounded-sm whitespace-nowrap hover:text-(--club-primary) ${focusClassName} ${pressClassName}`;

/** A link inside a heading or a row. */
export const titleLinkClassName = `rounded-sm transition-colors duration-160 hover:text-(--club-primary) ${focusClassName}`;

export const panelClassName =
  "relative rounded-[32px] bg-linear-to-b from-[#fdfdfd] to-[#f4f4f6] max-[860px]:rounded-3xl";

export const sectionTitleClassName =
  "text-[clamp(36px,4.1vw,60px)] font-medium leading-[1.08] tracking-[-0.035em] text-balance wrap-anywhere";

export const eventTitleClassName =
  "text-[clamp(26px,2.3vw,34px)] font-medium leading-[1.15] tracking-[-0.025em] text-balance wrap-anywhere";

export const mutedTextClassName = "text-(--club-muted) text-pretty wrap-anywhere";

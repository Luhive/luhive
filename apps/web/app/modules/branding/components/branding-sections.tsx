import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Copy01Icon,
  Download04Icon,
  Tick02Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";

import { cn } from "~/shared/lib/utils";
import {
  BOILERPLATE,
  BRAND_COLORS,
  BRAND_CONTACT_EMAIL,
  BRAND_FONTS,
  BRAND_SECTIONS,
  BRAND_ZIP,
  LOGO_ASSETS,
  MISUSE,
  NAMING_RULES,
  TILE_HEX,
  type BrandAsset,
  type BrandColor,
  type MisuseId,
} from "~/modules/branding/model/branding-content";

const CARD = "rounded-3xl border border-black/[0.06] bg-white";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

async function copyText(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
    return true;
  } catch {
    toast.error("Couldn't copy. Your browser blocked the clipboard.");
    return false;
  }
}

/** True for 1.5 s after `flash()`, to swap a copy icon for a tick. */
function useFlash() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), 1500);
    return () => clearTimeout(t);
  }, [on]);
  return [on, () => setOn(true)] as const;
}

// ---------------------------------------------------------------- hero

const step = (i: number) => ({ "--hero-i": i }) as CSSProperties;

export function BrandHero() {
  return (
    <header className="mx-auto w-[90vw] pt-32 md:pt-44 2xl:w-[76rem]">
      <div className="hero-enter mb-6 inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white py-1.5 pl-2 pr-3.5 text-xs font-semibold text-[#141414]" style={step(0)}>
        <span className="flex size-5 items-center justify-center rounded-full bg-[#FF6D23]">
          <img src="/brand/luhive-mark-white.svg" alt="" className="size-3" />
        </span>
        Brand kit
      </div>
      <h1 className="hero-enter max-w-4xl text-[2.75rem] font-bold leading-[1.02] tracking-[-0.035em] text-[#141414] md:text-7xl" style={step(1)}>
        The Luhive brand, <span className="text-primary">ready to use.</span>
      </h1>
      <p className="hero-enter mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg" style={step(2)}>
        Logos, colours and a few simple rules for writing about Luhive, featuring us at your
        event or building with us.
      </p>
      <div className="hero-enter mt-8 flex flex-wrap items-center gap-x-5 gap-y-3" style={step(3)}>
        <a
          href={BRAND_ZIP}
          download
          className={cn("inline-flex h-12 items-center gap-2 rounded-full bg-[#141414] pl-5 pr-6 text-sm font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-black active:scale-[0.97]", FOCUS)}
        >
          <HugeiconsIcon icon={Download04Icon} size={18} strokeWidth={2} />
          Download all assets
        </a>
        <span className="text-sm text-muted-foreground">ZIP · SVG + PNG · 600 KB</span>
      </div>

      {/* Brand board: the whole identity at a glance. */}
      <div className="mt-12 grid grid-cols-2 gap-3 md:mt-16 md:h-[28rem] md:grid-cols-12 md:grid-rows-2 md:gap-4">
        <div className="hero-enter group relative col-span-2 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-3xl bg-[#FF6D23] md:col-span-5 md:row-span-2 md:aspect-auto" style={step(4)}>
          <span aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_0%,rgba(255,255,255,0.28),transparent_55%)]" />
          <img
            src="/brand/luhive-mark-white.svg"
            alt="Luhive mark"
            className="relative w-[42%] transition-transform duration-500 ease-[var(--ease-out-strong)] group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transform-none"
          />
        </div>
        <div className="hero-enter relative col-span-2 flex aspect-[16/8] items-center justify-center overflow-hidden rounded-3xl bg-[#141414] md:col-span-7 md:aspect-auto" style={step(5)}>
          <span aria-hidden className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(80%_80%_at_50%_50%,black,transparent)]" />
          <img src="/brand/luhive-logo-on-dark.svg" alt="Luhive logo" className="relative w-[46%]" />
        </div>
        <div className={cn("hero-enter flex aspect-square flex-col justify-between p-5 md:col-span-3 md:aspect-auto md:p-6", CARD)} style={step(6)}>
          <span className="text-6xl font-semibold leading-none tracking-[-0.04em] text-[#141414] md:text-7xl">Aa</span>
          <span className="text-xs font-medium text-muted-foreground">Manrope · Geologica</span>
        </div>
        <div className={cn("hero-enter flex aspect-square flex-col justify-between p-5 md:col-span-4 md:aspect-auto md:p-6", CARD)} style={step(7)}>
          <div className="flex -space-x-3">
            {["#FF6D23", "#141414", "#F6F4F1", "#FFFFFF"].map((hex) => (
              <span key={hex} className="size-12 rounded-full border border-black/[0.08] ring-4 ring-white md:size-16" style={{ backgroundColor: hex }} />
            ))}
          </div>
          <span className="font-mono text-xs font-medium text-muted-foreground">#FF6D23 · #141414 · #F6F4F1</span>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------- navigation

function useActiveSection() {
  const [active, setActive] = useState<string>(BRAND_SECTIONS[0].id);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      // A thin band a third of the way down: whichever section crosses it is "current".
      { rootMargin: "-30% 0px -65% 0px" },
    );
    for (const s of BRAND_SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return active;
}

/** Desktop: sticky side list. Below lg: a sticky pill bar that scrolls sideways. */
export function BrandNav({ variant }: { variant: "side" | "bar" }) {
  const active = useActiveSection();

  if (variant === "bar") {
    return (
      <nav aria-label="On this page" className="sticky top-[5.5rem] z-40 mx-auto mt-16 w-[90vw] overflow-x-auto [scrollbar-width:none] lg:hidden">
        <ul className="inline-flex gap-1 rounded-full border border-black/[0.06] bg-white/80 p-1 backdrop-blur-md">
          {BRAND_SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={cn(
                  "block whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active === s.id ? "bg-[#141414] text-white" : "text-muted-foreground hover:text-[#141414]",
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <aside className="hidden lg:block">
      <nav aria-label="On this page" className="sticky top-28">
        <p className="mb-4 text-xs font-semibold text-[#141414]">On this page</p>
        <ul className="border-l border-black/[0.08]">
          {BRAND_SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={cn(
                  "-ml-px block border-l py-1.5 pl-4 text-sm transition-colors",
                  active === s.id
                    ? "border-[#FF6D23] font-semibold text-[#141414]"
                    : "border-transparent text-muted-foreground hover:text-[#141414]",
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={BRAND_ZIP}
          download
          className={cn("mt-8 inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-4 text-xs font-semibold text-[#141414] transition-colors hover:border-[#141414]", FOCUS)}
        >
          <HugeiconsIcon icon={Download04Icon} size={14} strokeWidth={2} />
          Download all
        </a>
      </nav>
    </aside>
  );
}

export function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-40 lg:scroll-mt-28">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#141414] md:text-[2rem]">{title}</h2>
        {intro ? <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">{intro}</p> : null}
      </div>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------- downloads

function FileButton({ href, label, title }: { href: string; label: string; title?: string }) {
  return (
    <a
      href={href}
      download={href.split("/").pop()}
      title={title}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-3.5 text-xs font-semibold text-[#141414] transition-colors hover:border-[#141414]", FOCUS)}
    >
      <HugeiconsIcon icon={Download04Icon} size={14} strokeWidth={2} />
      {label}
    </a>
  );
}

function CopySvgButton({ href, iconOnly = false }: { href: string; iconOnly?: boolean }) {
  const [copied, flash] = useFlash();
  return (
    <button
      type="button"
      aria-label="Copy SVG code"
      title="Copy SVG code"
      onClick={async () => {
        const svg = await fetch(href).then((r) => r.text());
        if (await copyText(svg, "SVG")) flash();
      }}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-muted-foreground transition-colors hover:bg-[#F6F4F1] hover:text-[#141414]",
        iconOnly ? "w-9" : "px-3",
        FOCUS,
      )}
    >
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={15} strokeWidth={2} />
      {iconOnly ? null : copied ? "Copied" : "Copy SVG"}
    </button>
  );
}

// ---------------------------------------------------------------- logo stage

const LOGO_TABS: Record<string, string> = {
  logo: "Colour",
  "logo-on-dark": "Reversed",
  "logo-white": "White",
  "logo-black": "Black",
};

/** One big stage; the tabs swap the background and the logo that belongs on it. */
export function LogoStage() {
  const [id, setId] = useState(LOGO_ASSETS[0].id);
  const current = LOGO_ASSETS.find((a) => a.id === id)!;

  return (
    <div className={cn("p-2", CARD)}>
      <div
        className="relative aspect-[16/10] rounded-2xl border border-black/[0.04] transition-colors duration-300 ease-out md:aspect-[16/7]"
        style={{ backgroundColor: TILE_HEX[current.tile] }}
      >
        {LOGO_ASSETS.map((a) => (
          <img
            key={a.id}
            src={`${a.file}.svg`}
            alt={a.id === id ? `Luhive ${a.name.toLowerCase()}` : ""}
            aria-hidden={a.id !== id}
            className={cn(
              "absolute inset-0 m-auto w-[52%] transition-opacity duration-300 ease-out md:w-[40%]",
              a.id === id ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      <div className="flex flex-col gap-4 px-2 pb-2 pt-4 md:flex-row md:items-center md:justify-between">
        <div role="radiogroup" aria-label="Logo variant" className="flex w-full rounded-full bg-[#F6F4F1] p-1 md:w-auto">
          {LOGO_ASSETS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={a.id === id}
              onClick={() => setId(a.id)}
              className={cn(
                "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold transition-colors md:flex-none md:gap-2 md:px-3",
                a.id === id ? "bg-white text-[#141414] shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-muted-foreground hover:text-[#141414]",
                FOCUS,
              )}
            >
              <span className="size-3 rounded-full border border-black/[0.12]" style={{ backgroundColor: TILE_HEX[a.tile] }} />
              {LOGO_TABS[a.id]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="text-xs text-muted-foreground">For {current.useOn.toLowerCase()}</p>
          <div className="flex items-center gap-1.5">
            <FileButton href={`${current.file}.svg`} label="SVG" />
            <FileButton href={`${current.file}.png`} label="PNG" title={`${current.pngSize} px`} />
            <CopySvgButton href={`${current.file}.svg`} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- mark & icon cards

export function AssetCard({ asset }: { asset: BrandAsset }) {
  return (
    <figure className={cn("group p-2", CARD)}>
      <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-black/[0.04]" style={{ backgroundColor: TILE_HEX[asset.tile] }}>
        <img
          src={`${asset.file}.svg`}
          alt={`Luhive ${asset.name.toLowerCase()}`}
          className={cn(
            "transition-transform duration-300 ease-[var(--ease-out-strong)] group-hover:scale-[1.06] motion-reduce:transform-none",
            asset.kind === "mark" ? "size-[30%]" : "size-[36%] drop-shadow-[0_10px_24px_rgba(0,0,0,0.14)]",
          )}
        />
      </div>
      <figcaption className="px-2 pb-2 pt-4">
        <p className="text-sm font-semibold text-[#141414]">{asset.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{asset.useOn}</p>
        <div className="mt-3 flex items-center gap-1.5">
          <FileButton href={`${asset.file}.svg`} label="SVG" />
          <FileButton href={`${asset.file}.png`} label="PNG" title={`${asset.pngSize} px`} />
          <CopySvgButton href={`${asset.file}.svg`} iconOnly />
        </div>
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------- naming

export function NamingSection() {
  return (
    <div className="grid gap-3 md:grid-cols-5 md:gap-4">
      <div className={cn("flex flex-col justify-between p-6 md:col-span-3 md:p-8", CARD)}>
        <p className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
          <span className="flex size-5 items-center justify-center rounded-full bg-[#15803D]/10">
            <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={3} />
          </span>
          Write it like this
        </p>
        <p className="mt-8 text-6xl font-bold tracking-[-0.04em] text-[#141414] md:text-7xl">{NAMING_RULES.do[0]}</p>
        <p className="mt-4 text-sm text-muted-foreground">One word. Capital L, the rest lowercase.</p>
      </div>
      <div className={cn("p-6 md:col-span-2 md:p-8", CARD)}>
        <p className="flex items-center gap-2 text-xs font-semibold text-destructive">
          <span className="flex size-5 items-center justify-center rounded-full bg-destructive/10">
            <HugeiconsIcon icon={Cancel01Icon} size={12} strokeWidth={3} />
          </span>
          Not like this
        </p>
        <ul className="mt-6 space-y-2.5">
          {NAMING_RULES.dont.map((n) => (
            <li key={n} className="text-lg font-semibold text-black/30 line-through decoration-destructive/50 decoration-2">
              {n}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- clear space

export function ClearSpaceSection() {
  return (
    <div className="grid gap-3 md:grid-cols-5 md:gap-4">
      <div className={cn("p-3 md:col-span-3", CARD)}>
        <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-[#F6F4F1]">
          {/* The tinted frame is the clear space: the height of the mark (x) on every side. */}
          <div className="relative rounded-sm bg-[#FF6D23]/[0.08] p-[clamp(1.5rem,5vw,3rem)] outline-1 outline-dashed outline-[#FF6D23]/50">
            <img src="/brand/luhive-logo.svg" alt="Luhive logo with clear space" className="h-[clamp(1.5rem,5vw,3rem)] w-auto bg-[#F6F4F1]" />
            <span className="absolute left-1/2 top-0 flex h-[clamp(1.5rem,5vw,3rem)] -translate-x-1/2 items-center font-mono text-[11px] font-semibold text-primary">x</span>
            <span className="absolute left-0 top-1/2 flex w-[clamp(1.5rem,5vw,3rem)] -translate-y-1/2 justify-center font-mono text-[11px] font-semibold text-primary">x</span>
          </div>
        </div>
        <p className="p-4 text-sm text-muted-foreground">
          Leave space equal to the height of the mark (<span className="font-mono font-semibold text-primary">x</span>) on every side. No text, edges or other logos inside it.
        </p>
      </div>
      <div className={cn("p-3 md:col-span-2", CARD)}>
        <div className="flex aspect-[16/9] items-center justify-center gap-10 rounded-2xl bg-[#F6F4F1] md:aspect-auto md:h-[calc(100%-4.75rem)]">
          <div className="text-center">
            <img src="/brand/luhive-logo.svg" alt="" className="mx-auto h-4 w-auto" />
            <p className="mt-4 font-mono text-[11px] text-muted-foreground">80px</p>
          </div>
          <div className="text-center">
            <img src="/brand/luhive-mark.svg" alt="" className="mx-auto size-4" />
            <p className="mt-4 font-mono text-[11px] text-muted-foreground">16px</p>
          </div>
        </div>
        <p className="p-4 text-sm text-muted-foreground">Smallest sizes on screen. Below 80px wide, use the mark alone.</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- colours

function ColorSwatch({ color, large = false }: { color: BrandColor; large?: boolean }) {
  const [copied, flash] = useFlash();
  const light = color.ink === "light";
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(color.hex, color.hex)) flash();
      }}
      aria-label={`Copy ${color.name} ${color.hex}`}
      style={{ backgroundColor: color.hex }}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 text-left transition-transform duration-150 active:scale-[0.985] md:p-6",
        light ? "text-white" : "border border-black/[0.08] text-[#141414]",
        large ? "min-h-56 md:col-span-2 md:row-span-2" : "min-h-40",
        FOCUS,
      )}
    >
      {large ? <span aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_15%_0%,rgba(255,255,255,0.25),transparent_55%)]" /> : null}
      <span className="relative flex items-start justify-between gap-3">
        <span>
          <span className={cn("block font-semibold", large ? "text-xl" : "text-sm")}>{color.name}</span>
          <span className={cn("mt-1 block text-xs", light ? "text-white/70" : "text-black/50")}>{color.role}</span>
        </span>
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100", light ? "bg-white/15" : "bg-black/[0.06]", copied && "md:opacity-100")}>
          <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={15} strokeWidth={2} />
        </span>
      </span>
      <span className="relative">
        <span className={cn("block font-mono font-semibold tracking-tight", large ? "text-4xl md:text-5xl" : "text-lg")}>{color.hex}</span>
        <span className={cn("mt-1 block font-mono text-[11px]", light ? "text-white/70" : "text-black/50")}>
          RGB {color.rgb}
          {large ? ` · ${color.token}` : null}
        </span>
      </span>
    </button>
  );
}

export function ColorsSection() {
  const [primary, ...rest] = BRAND_COLORS;
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
        <ColorSwatch color={primary} large />
        {rest.map((c) => (
          <ColorSwatch key={c.hex} color={c} />
        ))}
      </div>
      {/* Balance: orange is the accent, never the background for everything. */}
      <div className={cn("mt-3 flex flex-col gap-3 p-5 md:mt-4 md:flex-row md:items-center md:gap-6 md:p-6", CARD)}>
        <p className="shrink-0 text-sm font-semibold text-[#141414]">Balance</p>
        <div className="flex h-3 flex-1 overflow-hidden rounded-full border border-black/[0.08]" aria-hidden>
          <div className="w-[55%] bg-[#F6F4F1]" />
          <div className="w-[22%] bg-white" />
          <div className="w-[15%] bg-[#141414]" />
          <div className="w-[8%] bg-[#FF6D23]" />
        </div>
        <p className="text-xs text-muted-foreground md:max-w-[15rem]">Mostly canvas and white, ink for text, a little orange.</p>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- typography

export function TypographySection() {
  return (
    <div className="grid gap-3 md:gap-4">
      {BRAND_FONTS.map((font) => (
        <div key={font.name} className={cn("p-6 md:p-8", CARD)}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#141414]">{font.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{font.role}</p>
            </div>
            <a href={font.href} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs font-semibold text-primary hover:underline">
              Google Fonts ↗
            </a>
          </div>
          <p className="mt-8 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#141414] md:text-6xl" style={{ fontFamily: font.fontFamily }}>
            {font.sample}
          </p>
          <div className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-black/[0.06] pt-5" style={{ fontFamily: font.fontFamily }}>
            {font.weights.map((w) => (
              <span key={w.weight} className="text-base text-[#141414]" style={{ fontWeight: w.weight }}>
                {w.label} <span className="font-mono text-[11px] font-normal text-muted-foreground">{w.weight}</span>
              </span>
            ))}
            <span className="ml-auto hidden text-sm tracking-wide text-black/40 md:block">AaBbCc 0123 ƏəĞğŞşÇç</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- misuse

function MisuseExample({ id }: { id: MisuseId }) {
  const logo = "/brand/luhive-logo.svg";
  switch (id) {
    case "recolor":
      return <img src={logo} alt="" className="w-[58%] [filter:hue-rotate(160deg)]" />;
    case "stretch":
      return <img src={logo} alt="" className="h-[24%] w-[74%]" style={{ objectFit: "fill" }} />;
    case "rotate":
      return <img src={logo} alt="" className="w-[58%] -rotate-[14deg]" />;
    case "effects":
      return <img src={logo} alt="" className="w-[58%] [filter:drop-shadow(3px_4px_0_#FF6D23)_drop-shadow(0_0_6px_rgba(0,0,0,0.5))]" />;
    case "contrast":
      return (
        <div className="flex size-full items-center justify-center bg-[#E7712F]">
          <img src={logo} alt="" className="w-[58%]" />
        </div>
      );
    case "rearrange":
      return (
        <div className="flex flex-col items-center gap-1">
          <img src="/brand/luhive-mark.svg" alt="" className="size-9" />
          <span className="text-xl font-bold italic text-[#141414]">luhive</span>
        </div>
      );
  }
}

export function MisuseSection() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {MISUSE.map((m) => (
        <figure key={m.id} className={cn("p-2", CARD)}>
          <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-[#F6F4F1]">
            <MisuseExample id={m.id} />
          </div>
          <figcaption className="flex items-start gap-2 px-2 py-3 text-xs text-[#141414] md:text-sm">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive text-white">
              <HugeiconsIcon icon={Cancel01Icon} size={10} strokeWidth={3} />
            </span>
            {m.label}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- press

export function PressSection() {
  const [copied, flash] = useFlash();
  return (
    <div className="grid gap-3 md:grid-cols-5 md:gap-4">
      <div className={cn("p-6 md:col-span-3 md:p-8", CARD)}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#141414]">About Luhive</p>
          <button
            type="button"
            onClick={async () => {
              if (await copyText(BOILERPLATE, "Description")) flash();
            }}
            className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-[#F6F4F1] hover:text-[#141414]", FOCUS)}
          >
            <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={14} strokeWidth={2} />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="text-base leading-relaxed text-[#141414]/80 md:text-lg">{BOILERPLATE}</p>
      </div>
      <div className="relative flex flex-col overflow-hidden rounded-3xl bg-[#141414] p-6 text-white md:col-span-2 md:p-8">
        <img src="/brand/luhive-mark.svg" alt="" className="pointer-events-none absolute -bottom-8 -right-8 size-40 opacity-20" />
        <p className="relative text-sm font-semibold">Need something else?</p>
        <p className="relative mt-2 text-sm leading-relaxed text-white/60">
          Another format, a co-branded lockup, or a question about using the logo. Write to us.
        </p>
        <a href={`mailto:${BRAND_CONTACT_EMAIL}`} className="relative mt-auto pt-8 text-xl font-semibold text-[#FF6D23] hover:underline">
          {BRAND_CONTACT_EMAIL}
        </a>
      </div>
    </div>
  );
}

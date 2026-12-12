"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { LOGO_PATH_BACK, LOGO_PATH_FRONT } from "@/components/logo/logo-paths";
import { cn } from "@/lib/utils";

type BrandPalette = {
  light: string;
  soft: string;
  mid: string;
  accent: string;
  dark: string;
  ink: string;
};

/** Deckva product blue (#2f5bff) ramp for the empty-state board. */
const DECKVA_PALETTE: BrandPalette = {
  light: "#eef1ff",
  soft: "#c5cef5",
  mid: "#7b8ef0",
  accent: "#2f5bff",
  dark: "#1a2347",
  ink: "#0b0d14",
};

const LOGO_MARK_TILE = "/brand-kit/logo-mark-tile.png";
/** Pink studio portrait — bottom-left. */
const PORTRAIT_PINK = "/brand-kit/street-woman-1.png";
/** Night / street frame — top-middle. */
const PORTRAIT_NIGHT = "/brand-kit/street-woman-2.jpg";

const HERO_POOL = [
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=800&q=80",
  "/brand-kit/art-texture.jpg",
] as const;

const PALETTE_GRADIENT = `linear-gradient(to right, ${[
  DECKVA_PALETTE.light,
  DECKVA_PALETTE.soft,
  DECKVA_PALETTE.mid,
  DECKVA_PALETTE.accent,
  DECKVA_PALETTE.dark,
  DECKVA_PALETTE.ink,
].join(", ")})`;

function BrandMark({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      style={{ color }}
    >
      <path d={LOGO_PATH_BACK} fill="currentColor" opacity={0.55} />
      <path d={LOGO_PATH_FRONT} fill="currentColor" />
    </svg>
  );
}

/** Clear-space plate: centered mark + guide marks, no grid strokes. */
function LogoClearSpace({ ink }: { ink: string }) {
  const cells = Array.from({ length: 9 }, (_, index) => {
    if (index === 4) {
      return (
        <div key="lockup" className="flex items-center justify-center">
          <BrandMark size={44} color={ink} />
        </div>
      );
    }

    return (
      <div
        key={`x-${index}`}
        className="flex items-center justify-center text-[10px] font-medium leading-none text-zinc-500/80"
      >
        x
      </div>
    );
  });

  return (
    <div className="grid h-full w-full grid-cols-3 grid-rows-3 bg-[#f3f3f4]">
      {cells}
    </div>
  );
}

/** Deckva brand-board mosaic for Assets empty state. */
export function DeckvaBrandBanner({ className }: { className?: string }) {
  const [hero, setHero] = useState<string | null>(null);

  useEffect(() => {
    setHero(HERO_POOL[Math.floor(Math.random() * HERO_POOL.length)]!);
  }, []);

  const { soft, ink } = DECKVA_PALETTE;

  return (
    <div
      aria-hidden
      className={cn(
        "mx-auto w-full max-w-[32rem] overflow-hidden rounded-2xl bg-[#111] p-[3px]",
        className,
      )}
    >
      <div
        className={cn(
          "grid gap-[3px]",
          "grid-cols-[1.05fr_1.15fr_0.95fr]",
          "grid-rows-[7.5rem_1.65rem_6.25rem] sm:grid-rows-[8.75rem_1.85rem_7.25rem]",
        )}
      >
        {/* Typography */}
        <div
          className="flex items-center justify-center rounded-[2px]"
          style={{ backgroundColor: soft }}
        >
          <span
            className="text-[3.5rem] font-medium leading-none tracking-[-0.03em] sm:text-[4.25rem]"
            style={{ color: ink }}
          >
            Aa
          </span>
        </div>

        {/* Night portrait — centered */}
        <div className="relative overflow-hidden rounded-[2px] bg-muted">
          <Image
            src={PORTRAIT_NIGHT}
            alt=""
            fill
            unoptimized
            className="object-cover object-center"
            sizes="200px"
          />
        </div>

        {/* Hero — spans two rows */}
        <div className="relative row-span-2 overflow-hidden rounded-[2px] bg-muted">
          {hero ? (
            <Image
              src={hero}
              alt=""
              fill
              unoptimized
              className="object-cover object-center"
              sizes="160px"
            />
          ) : null}
        </div>

        {/* Palette strip — product blue ramp */}
        <div
          className="col-span-2 min-h-0 overflow-hidden rounded-[2px]"
          style={{ backgroundImage: PALETTE_GRADIENT }}
        />

        {/* Pink studio portrait — centered */}
        <div className="relative overflow-hidden rounded-[2px] bg-muted">
          <Image
            src={PORTRAIT_PINK}
            alt=""
            fill
            unoptimized
            className="object-cover object-center"
            sizes="180px"
          />
        </div>

        {/* Logo clear-space plate */}
        <div className="overflow-hidden rounded-[2px]">
          <LogoClearSpace ink={ink} />
        </div>

        {/* Mark tile — photo instead of SVG */}
        <div className="relative overflow-hidden rounded-[2px] bg-[#d2deee]">
          <Image
            src={LOGO_MARK_TILE}
            alt=""
            fill
            unoptimized
            className="object-cover object-center"
            sizes="120px"
          />
        </div>
      </div>
    </div>
  );
}

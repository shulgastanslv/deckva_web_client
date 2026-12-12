"use client";

import { useEffect, useState, type CSSProperties } from "react";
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

type BrandBoard = {
  palette: BrandPalette;
  portrait: string;
  hero: string;
  street: string;
};

/** Soft bluish ground for the mark tile (not the random palette soft). */
const MARK_SOFT_BLUE = "hsl(218 42% 88%)";

const HERO_POOL = [
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=800&q=80",
  "/brand-kit/art-texture.jpg",
] as const;

const PORTRAIT_POOL = [
  "/brand-kit/street-woman-1.png",
  "/brand-kit/street-woman-2.jpg",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
] as const;

const STREET_POOL = [
  "/brand-kit/street-woman-2.jpg",
  "/brand-kit/street-woman-1.png",
] as const;

function hsl(h: number, s: number, l: number) {
  return `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
}

function randomPalette(): BrandPalette {
  const hue = Math.random() * 360;
  const sat = 42 + Math.random() * 38;
  const accentL = 42 + Math.random() * 14;
  return {
    light: hsl(hue, sat * 0.35, 94),
    soft: hsl(hue, sat * 0.55, 82),
    mid: hsl(hue, sat * 0.75, 62),
    accent: hsl(hue, Math.min(sat + 12, 82), accentL),
    dark: hsl(hue, sat * 0.45, 14),
    ink: hsl(hue, 18, 8),
  };
}

function pickFromPool(pool: readonly string[]): string {
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function pickDistinct(pool: readonly string[], other: string): string {
  let pick = pickFromPool(pool);
  if (pick === other && pool.length > 1) {
    pick = pool[(pool.indexOf(pick) + 1) % pool.length]!;
  }
  return pick;
}

function pickBoard(): BrandBoard {
  const portrait = pickFromPool(PORTRAIT_POOL);
  return {
    palette: randomPalette(),
    portrait,
    hero: pickFromPool(HERO_POOL),
    street: pickDistinct(STREET_POOL, portrait),
  };
}

function BrandMark({
  size,
  className,
  style,
}: {
  size: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={className}
      style={style}
    >
      <path d={LOGO_PATH_BACK} fill="currentColor" opacity={0.55} />
      <path d={LOGO_PATH_FRONT} fill="currentColor" />
    </svg>
  );
}

/** Clear-space plate: large centered mark, no wordmark. */
function LogoClearSpace({ ink }: { ink: string }) {
  const cells = Array.from({ length: 9 }, (_, index) => {
    if (index === 4) {
      return (
        <div key="lockup" className="flex items-center justify-center">
          <BrandMark size={44} style={{ color: ink }} />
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
    <div
      className="grid h-full w-full grid-cols-3 grid-rows-3"
      style={{
        backgroundColor: "#f3f3f4",
        backgroundImage:
          "linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)",
        backgroundSize: "calc(100% / 3) calc(100% / 3)",
      }}
    >
      {cells}
    </div>
  );
}

/** Deckva brand-board mosaic for Assets empty state. */
export function DeckvaBrandBanner({ className }: { className?: string }) {
  const [board, setBoard] = useState<BrandBoard | null>(null);

  useEffect(() => {
    setBoard(pickBoard());
  }, []);

  const palette = board?.palette;
  const swatches = palette
    ? [
        palette.light,
        palette.soft,
        palette.mid,
        palette.accent,
        palette.dark,
        palette.ink,
      ]
    : Array.from({ length: 6 }, () => "transparent");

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
          className="flex items-center justify-center rounded-[2px] transition-colors duration-500"
          style={{ backgroundColor: palette?.soft ?? "#dce4ff" }}
        >
          <span
            className="text-[3.5rem] font-medium leading-none tracking-[-0.03em] sm:text-[4.25rem]"
            style={{ color: palette?.ink ?? "#14151c" }}
          >
            Aa
          </span>
        </div>

        {/* Portrait */}
        <div className="relative overflow-hidden rounded-[2px] bg-muted">
          {board ? (
            <Image
              src={board.portrait}
              alt=""
              fill
              unoptimized
              className="object-cover object-[center_22%]"
              sizes="200px"
            />
          ) : null}
        </div>

        {/* Hero — spans two rows */}
        <div className="relative row-span-2 overflow-hidden rounded-[2px] bg-muted">
          {board ? (
            <Image
              src={board.hero}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="160px"
            />
          ) : null}
        </div>

        {/* Palette strip */}
        <div className="col-span-2 grid grid-cols-6 gap-[3px] overflow-hidden rounded-[2px]">
          {swatches.map((hex, index) => (
            <span
              key={`${hex}-${index}`}
              className="min-h-0 min-w-0 transition-colors duration-500"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>

        {/* Street photo */}
        <div className="relative overflow-hidden rounded-[2px] bg-muted">
          {board ? (
            <Image
              src={board.street}
              alt=""
              fill
              unoptimized
              className="object-cover object-center"
              sizes="180px"
            />
          ) : null}
        </div>

        {/* Logo clear-space plate */}
        <div className="overflow-hidden rounded-[2px]">
          <LogoClearSpace ink={palette?.ink ?? "#14151c"} />
        </div>

        {/* Mark on soft bluish ground */}
        <div
          className="flex items-center justify-center rounded-[2px]"
          style={{ backgroundColor: MARK_SOFT_BLUE }}
        >
          <BrandMark
            size={32}
            style={{ color: palette?.ink ?? "#14151c" }}
          />
        </div>
      </div>
    </div>
  );
}

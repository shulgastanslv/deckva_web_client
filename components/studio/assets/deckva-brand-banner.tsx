"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import Logo from "@/components/logo/logo";
import { cn } from "@/lib/utils";

/** Deckva brand-board mosaic for Assets empty state (Lovart-style bento). */
export function DeckvaBrandBanner({ className }: { className?: string }) {
  const t = useTranslations("studio.assets");

  return (
    <div
      aria-hidden
      className={cn(
        "mx-auto w-full max-w-[28rem] overflow-hidden rounded-2xl bg-foreground p-[3px] sm:max-w-[32rem]",
        className,
      )}
    >
      <div
        className={cn(
          "grid gap-[3px]",
          "grid-cols-[1.05fr_1.15fr_0.95fr] grid-rows-[7.5rem_1.65rem_6.25rem]",
          "sm:grid-rows-[8.75rem_1.85rem_7.25rem]",
        )}
      >
        {/* Typography */}
        <div className="flex items-center justify-center rounded-[2px] bg-[#dce4ff] dark:bg-[#2a3560]">
          <span className="text-[3.5rem] font-medium leading-none tracking-tight text-[#14151c] sm:text-[4.25rem] dark:text-[#e8ecf7]">
            Aa
          </span>
        </div>

        {/* Slogan + wordmark */}
        <div className="relative flex flex-col justify-between rounded-[2px] bg-[#14151c] p-3 sm:p-3.5 dark:bg-[#0a0a0c]">
          <p className="max-w-[11rem] text-[12px] font-medium leading-snug tracking-tight text-[#dce4ff] sm:text-[13px]">
            {t("bannerSlogan")}
          </p>
          <span className="self-end text-[11px] font-medium tracking-wide text-white/90 sm:text-[12px]">
            Deckva
          </span>
        </div>

        {/* Hero image */}
        <div className="relative row-span-2 overflow-hidden rounded-[2px] bg-muted">
          <Image
            src="/landing/examples/3.webp"
            alt=""
            fill
            className="object-cover"
            sizes="160px"
          />
        </div>

        {/* Palette strip */}
        <div className="col-span-2 grid grid-cols-6 gap-[3px] overflow-hidden rounded-[2px]">
          {[
            "#f6f6f6",
            "#e8ecf7",
            "#b8c7ff",
            "#4c75fc",
            "#3361FF",
            "#14151c",
          ].map((hex) => (
            <span
              key={hex}
              className="min-h-0 min-w-0"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>

        {/* Carousel / texture */}
        <div className="relative overflow-hidden rounded-[2px] bg-muted">
          <Image
            src="/landing/examples/1.webp"
            alt=""
            fill
            className="object-cover"
            sizes="180px"
          />
        </div>

        {/* Logo construction */}
        <div className="relative flex items-center justify-center overflow-hidden rounded-[2px] bg-white dark:bg-zinc-100">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
          />
          <Logo
            width={36}
            height={36}
            href="file:"
            className="relative z-[1] hover:rotate-0"
          />
        </div>

        {/* Mark */}
        <div className="flex items-center justify-center rounded-[2px] bg-[#3361FF]">
          <Logo
            width={32}
            height={32}
            href="file:"
            className="text-white hover:rotate-0 [&_path]:!text-white"
          />
        </div>
      </div>
    </div>
  );
}

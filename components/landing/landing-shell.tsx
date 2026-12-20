"use client";

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Shared outer pad between landing islands */
export const landSectionPad = "px-3 py-4 sm:px-5 sm:py-6";

/** Chained section wash. `to` of one band is `from` of the next. */
export function landWash(from: number, to: number): CSSProperties {
  return {
    "--from": `var(--wash-${from})`,
    "--to": `var(--wash-${to})`,
  } as CSSProperties;
}

/** Island radius — same liquid glass in light and dark */
export const landIsland = "land-glass rounded-4xl";

/** Section / hero-scale title — Miro-style massive, tight type */
export const landTitle =
  "text-4xl font-extrabold tracking-tighter leading-[1.05] sm:text-5xl md:text-6xl md:leading-[1]";

/** Card / block title */
export const landCardTitle =
  "text-2xl font-bold tracking-tight leading-[1.12] sm:text-3xl";

/** Section subtitle under LandingHead */
export const landSub =
  "text-lg font-medium leading-relaxed text-[#050038]/60 dark:text-muted-foreground sm:text-xl";

/** Card body / supporting line */
export const landCardSub =
  "text-base font-medium leading-relaxed sm:text-lg text-[#050038]/60 dark:text-muted-foreground";

/** Shared layout primitives */
export function LandingSection({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "mx-auto w-full max-w-[1440px] scroll-mt-32 px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px] lg:py-32",
        className
      )}
    >
      {children}
    </section>
  );
}

/** Miro homepage island: white board on soft outer canvas */
export function MiroBoard({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-28 overflow-hidden",
        landIsland,
        "px-6 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20",
        className,
      )}
    >
      {children}
    </section>
  );
}

export const landSerif =
  "font-[family-name:var(--font-landing-serif)] font-medium tracking-tight text-[#050038] dark:text-foreground";

export const landMuted =
  "text-base leading-relaxed text-[#050038]/55 dark:text-muted-foreground sm:text-lg";

export const landStackBoard = cn(
  landIsland,
  "flex flex-col items-center px-6 py-14 text-center sm:px-10 sm:py-16 lg:px-14 lg:py-20",
);

export const landStackTitle = cn(
  landSerif,
  "max-w-[24ch] text-[2.15rem] leading-[1.08] text-balance sm:text-[2.75rem] lg:text-[3.1rem]",
);

export const landStackSubtitle = cn(
  landSerif,
  "text-[1.65rem] leading-[1.12] text-balance sm:text-[2.15rem]",
);

export function LandingHead({
  eyebrow,
  title,
  text,
  light = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-10 max-w-4xl sm:mb-16">
      {eyebrow ? (
        <p
          className={cn(
            "mb-4 text-sm font-bold uppercase tracking-widest",
            light ? "text-[#FFD02F]" : "text-[#4262FF]"
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={cn(
          landTitle,
          light ? "text-white" : "text-[#050038] dark:text-foreground"
        )}
      >
        {title}
      </h2>
      {text ? (
        <p
          className={cn(
            "mt-6 max-w-2xl",
            landSub,
            light ? "text-white/80" : ""
          )}
        >
          {text}
        </p>
      ) : null}
    </div>
  );
}

export function LandingLayer({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "land-glass relative overflow-hidden rounded-4xl",
        className
      )}
    >
      {children}
    </div>
  );
}

export function LandingGrid({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("grid gap-6 sm:gap-8", className)}>{children}</div>;
}

export function LandingPad({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("p-8 sm:p-12 lg:p-16", className)}>{children}</div>
  );
}
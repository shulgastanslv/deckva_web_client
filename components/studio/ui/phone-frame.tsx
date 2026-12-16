"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Front-facing iPhone 17 Pro silver — screen hole from the frame template. */
export const IPHONE_17_PRO = {
  /** 900px-wide WebP. Screen hole stays transparent; percents below use the 1406 template. */
  src: "/mockups/iphone-17-pro-silver.webp",
  width: 1406,
  height: 2822,
  screen: { x: 100, y: 100, width: 1206, height: 2622 },
} as const;

const SIZE = {
  sm: "w-[min(100%,14.5rem)]",
  md: "w-[min(100%,16.5rem)]",
  lg: "w-[min(100%,18.5rem)]",
  xl: "w-[min(100%,20.5rem)]",
  fluid: "w-full",
  /** Width comes from height + aspect-ratio (or className). */
  auto: "",
} as const;

export function PhoneFrame({
  children,
  className,
  widthClass,
  size = "fluid",
  /** Expand screen hole under the bezel. Keep low so chrome doesn’t spill past the curve. */
  bleed = 12,
  /** Hero LCP frame: eager + high priority. */
  priority = false,
  /** Off-screen frame: don't compete with the LCP image. */
  defer = false,
}: {
  children: ReactNode;
  className?: string;
  widthClass?: string;
  /** Preset widths for adaptive phone grids */
  size?: keyof typeof SIZE;
  bleed?: number;
  priority?: boolean;
  defer?: boolean;
}) {
  const { width, height, screen } = IPHONE_17_PRO;

  return (
    <div
      className={cn(
        "relative mx-auto",
        // Height-constrained callers pass `h-* w-auto` via className (wins over fluid).
        SIZE[size],
        widthClass,
        className,
      )}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        className="absolute overflow-hidden bg-black"
        style={{
          left: `${((screen.x - bleed) / width) * 100}%`,
          top: `${((screen.y - bleed) / height) * 100}%`,
          width: `${((screen.width + bleed * 2) / width) * 100}%`,
          height: `${((screen.height + bleed * 2) / height) * 100}%`,
          borderRadius: "17.5% / 8.1%",
        }}
      >
        <div className="h-full w-full">{children}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={IPHONE_17_PRO.src}
        alt=""
        width={width}
        height={height}
        decoding="async"
        loading={priority ? "eager" : defer ? "lazy" : undefined}
        fetchPriority={priority ? "high" : defer ? "low" : undefined}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none"
        draggable={false}
      />
    </div>
  );
}

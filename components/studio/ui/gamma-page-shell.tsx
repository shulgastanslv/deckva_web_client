"use client";

import type { ReactNode } from "react";

import { OverlayScroll } from "@/components/ui/overlay-scroll";
import { cn } from "@/lib/utils";

/**
 * Nested studio page: side rail on desktop.
 * On phone, only a compact `mobileBar` (title + selects) — never the tall
 * vertical sidebar stacked above content (that ate ~half the viewport).
 */
export function GammaPageShell({
  sidebar,
  mobileBar,
  children,
  className,
  mobileNavLabel,
}: {
  sidebar?: ReactNode;
  /** Compact phone chrome. Prefer this over stacking `sidebar`. */
  mobileBar?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Fallback title when `mobileBar` is omitted but `sidebar` exists. */
  mobileNavLabel?: string;
}) {
  if (!sidebar && !mobileBar) {
    return (
      <div
        className={cn(
          "flex h-full min-h-0 w-full flex-col overflow-hidden bg-transparent",
          "px-3 pb-3 pt-1 sm:p-4",
          className,
        )}
      >
        {children}
      </div>
    );
  }

  const phoneChrome =
    mobileBar ??
    (mobileNavLabel ? (
      <h1 className={gammaMobileTitle}>{mobileNavLabel}</h1>
    ) : null);

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden bg-transparent md:flex-row",
        "px-0 pb-2 md:px-4 md:pb-4 md:pt-1",
        className,
      )}
    >
      {phoneChrome ? (
        <div className="shrink-0 px-4 pb-3 pt-2 md:hidden">{phoneChrome}</div>
      ) : null}

      {sidebar ? (
        <OverlayScroll className="hidden h-full w-[15.5rem] shrink-0 md:block">
          <div className="px-3 py-4">{sidebar}</div>
        </OverlayScroll>
      ) : null}

      <OverlayScroll className="min-h-0 min-w-0 flex-1">
        <div className="flex min-h-full min-w-0 flex-1 flex-col">{children}</div>
      </OverlayScroll>
    </div>
  );
}

/** Phone page title — one line, not a desktop side-rail headline. */
export const gammaMobileTitle =
  "text-[34px] font-semibold leading-[1.05] tracking-tight text-foreground";

/** Row under the phone title for selects / actions. */
export const gammaMobileControls = "mt-2 flex items-center gap-2";

export const gammaSideTitle =
  "text-[18px] font-semibold tracking-tight text-foreground";

export const gammaSideNav = "mt-2 flex flex-col gap-0.5 md:mt-3";

export function gammaSideNavItem(active: boolean, disabled = false) {
  return cn(
    "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-normal transition-colors",
    disabled && "pointer-events-none opacity-40",
    active
      ? "bg-muted/60 text-foreground"
      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
  );
}

export const gammaMainPad =
  "flex flex-1 flex-col gap-4 px-4 py-3 sm:gap-5 sm:px-8 sm:py-6";

export const gammaSectionLabel =
  "px-2 text-[11px] font-normal uppercase tracking-wide text-muted-foreground";

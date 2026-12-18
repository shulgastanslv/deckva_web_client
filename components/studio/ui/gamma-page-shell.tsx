"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Nested studio page: side rail on desktop, stacked header on mobile.
 * Avoids a second bottom-sheet on top of StudioShell’s mobile nav.
 */
export function GammaPageShell({
  sidebar,
  children,
  className,
  mobileNavLabel: _mobileNavLabel,
}: {
  sidebar?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Kept for call-site compatibility; title lives in `sidebar` / page. */
  mobileNavLabel?: string;
}) {
  if (!sidebar) {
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

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden bg-transparent md:flex-row",
        "px-0 pb-2 md:px-4 md:pb-4 md:pt-1",
        className,
      )}
    >
      {/* Mobile: page context stacked above content (no extra sheet). */}
      <div className="shrink-0 border-b border-border/40 px-3.5 py-3 md:hidden">
        {sidebar}
      </div>

      <aside className="hidden h-full w-[15.5rem] shrink-0 overflow-y-auto overscroll-contain px-3 py-4 md:block">
        {sidebar}
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        {children}
      </div>
    </div>
  );
}

export const gammaSideTitle =
  "text-[18px] font-semibold tracking-tight text-foreground";

export const gammaSideNav = "mt-2 flex flex-col gap-0.5 md:mt-3";

export function gammaSideNavItem(active: boolean, disabled = false) {
  return cn(
    "flex min-h-11 items-center gap-2.5 rounded-md px-2.5 text-[14px] font-normal transition-colors md:h-9 md:min-h-0 md:text-[13px]",
    disabled && "pointer-events-none opacity-40",
    active
      ? "bg-muted/60 text-foreground"
      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
  );
}

export const gammaMainPad =
  "flex flex-1 flex-col gap-3 px-3.5 py-3 sm:gap-5 sm:px-8 sm:py-6";

export const gammaSectionLabel =
  "px-2 text-[11px] font-normal uppercase tracking-wide text-muted-foreground";

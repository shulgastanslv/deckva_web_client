import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Gamma-like nested page: local sidebar + main pane inside StudioShell. */
export function GammaPageShell({
  sidebar,
  children,
  className,
}: {
  sidebar: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden bg-background dark:bg-muted/20 md:flex-row",
        className,
      )}
    >
      <aside className="max-h-[40vh] w-full shrink-0 overflow-y-auto border-b border-border/40 px-3 py-3 md:max-h-none md:h-full md:w-[15.5rem] md:border-b-0 md:py-4">
        {sidebar}
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

export const gammaSideTitle =
  "px-2 text-[18px] font-semibold tracking-tight text-foreground";

export const gammaSideNav =
  "mt-3 flex flex-col gap-0.5";

export function gammaSideNavItem(active: boolean, disabled = false) {
  return cn(
    "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-normal transition-colors",
    disabled && "pointer-events-none opacity-40",
    active
      ? "bg-muted/60 text-foreground"
      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
  );
}

export const gammaMainPad = "flex flex-1 flex-col gap-5 px-5 py-6 sm:px-8";

export const gammaSectionLabel =
  "px-2 text-[11px] font-normal uppercase tracking-wide text-muted-foreground";

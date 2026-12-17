"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { PanelLeftOpenIcon as PanelLeftOpen } from "@/components/icons/panel-left-open";
import { controlSize } from "@/components/ui/control";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** Gamma-like nested page: local sidebar + main pane inside StudioShell. */
export function GammaPageShell({
  sidebar,
  children,
  className,
  mobileNavLabel,
}: {
  sidebar?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Short label for the mobile nav trigger (defaults to “Menu”). */
  mobileNavLabel?: string;
}) {
  const tn = useTranslations("studio.nav");
  const [navOpen, setNavOpen] = useState(false);
  const label = mobileNavLabel?.trim() || tn("openMenu");

  if (!sidebar) {
    return (
      <div className={cn("flex h-full min-h-0 w-full flex-col overflow-hidden bg-background dark:bg-muted/20 p-4", className)}>
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden bg-background dark:bg-muted/20 md:flex-row p-4",
        className,
      )}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-border/40 px-3 py-2 md:hidden">
        <button
          type="button"
          aria-label={label}
          aria-expanded={navOpen}
          onClick={() => setNavOpen(true)}
          className={cn(
            controlSize,
            "inline-flex items-center justify-center rounded-md text-foreground hover:bg-muted/40",
          )}
        >
          <PanelLeftOpen className="size-5 stroke-[1.5]" />
        </button>
        <span className="min-w-0 truncate text-[13px] font-normal text-muted-foreground">
          {label}
        </span>
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent
          side="bottom"
          showCloseButton
          className="flex max-h-[min(88dvh,36rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0 md:hidden"
        >
          <SheetHeader className="shrink-0 border-b border-border/40 px-3.5 py-2.5">
            <SheetTitle className="text-[13px] font-normal text-muted-foreground">
              {label}
            </SheetTitle>
          </SheetHeader>
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3"
            onClick={(event) => {
              const target = event.target as HTMLElement | null;
              if (
                target?.closest(
                  "a,button,[role='option'],[data-slot='select-item']",
                )
              ) {
                setNavOpen(false);
              }
            }}
          >
            {sidebar}
          </div>
        </SheetContent>
      </Sheet>

      <aside className="hidden h-full w-[15.5rem] shrink-0 overflow-y-auto px-3 py-4 md:block">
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

export const gammaSideNav = "mt-3 flex flex-col gap-0.5";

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
  "flex flex-1 flex-col gap-4 px-3.5 py-4 sm:gap-5 sm:px-8 sm:py-6";

export const gammaSectionLabel =
  "px-2 text-[11px] font-normal uppercase tracking-wide text-muted-foreground";

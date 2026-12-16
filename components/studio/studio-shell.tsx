"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { XIcon as X } from "@/components/icons/x";

import { StudioHeader } from "@/components/studio/header/studio-header";
import { StudioSidebar } from "@/components/studio/sidebar/studio-sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const SIDEBAR_COLLAPSED_KEY = "deckva-studio-sidebar-collapsed";

export function StudioShell({ children }: { children: ReactNode }) {
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarReady, setSidebarReady] = useState(false);

  useEffect(() => {
    try {
      setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1");
    } catch {
      /* ignore */
    }
    setSidebarReady(true);
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  return (
    <TooltipProvider delayDuration={250}>
      <div
        className={cn(
          "flex h-dvh w-full overflow-hidden bg-background text-foreground md:bg-studio-canvas md:p-2",
          !(sidebarReady && sidebarCollapsed) && "md:gap-2",
        )}
      >
        <div
          className={cn(
            "hidden min-h-0 overflow-hidden transition-[width,opacity] duration-200 ease-out md:flex",
            sidebarReady && sidebarCollapsed
              ? "pointer-events-none w-0 opacity-0"
              : "w-[280px] opacity-100",
          )}
          aria-hidden={sidebarCollapsed || undefined}
          inert={sidebarCollapsed || undefined}
        >
          <StudioSidebar onCollapse={toggleSidebar} />
        </div>

        {navOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label={tn("closeMenu")}
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setNavOpen(false)}
            />
            <div className="absolute inset-y-2 left-0 flex w-[min(17.5rem,86vw)] flex-col overflow-hidden py-[max(0.5rem,env(safe-area-inset-top))] pl-[max(0.5rem,env(safe-area-inset-left))]">
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] border border-border/40 bg-background/95 shadow-sm backdrop-blur-2xl dark:border-border/50 dark:bg-background/92">
                <div className="flex shrink-0 items-center justify-between px-3.5 py-2.5">
                  <span className="px-1 text-[13px] font-normal text-muted-foreground">
                    {tn("studio")}
                  </span>
                  <button
                    type="button"
                    aria-label={tc("close")}
                    onClick={() => setNavOpen(false)}
                    className="flex size-9 items-center justify-center rounded-md text-foreground hover:bg-muted/40"
                  >
                    <X className="size-5 stroke-[1.5]" />
                  </button>
                </div>
                <StudioSidebar className="min-h-0 w-full flex-1 bg-transparent" />
              </div>
            </div>
          </div>
        ) : null}

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background md:rounded-2xl md:bg-studio-panel">
            <StudioHeader
              onMenu={() => setNavOpen(true)}
              sidebarCollapsed={sidebarCollapsed}
              onToggleSidebar={toggleSidebar}
            />
            <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
              {children}
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

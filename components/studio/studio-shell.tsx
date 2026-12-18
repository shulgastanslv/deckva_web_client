"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { listBrandKits } from "@/actions/brand-kit";
import { StudioHeader } from "@/components/studio/header/studio-header";
import { StudioSidebar } from "@/components/studio/sidebar/studio-sidebar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const SIDEBAR_COLLAPSED_KEY = "deckva-studio-sidebar-collapsed";

export function StudioShell({ children }: { children: ReactNode }) {
  const tn = useTranslations("studio.nav");
  const pathname = usePathname();
  const { status } = useSession();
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

  /** Prefetch active brand kit so studio home + editor generate use it. */
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    void listBrandKits().then((result) => {
      if (cancelled || !result.success || result.brands.length === 0) return;
      const state = useInfinityStore.getState();
      if (
        state.brandKitId &&
        result.brands.some((row) => row.id === state.brandKitId)
      ) {
        return;
      }
      const first = result.brands[0];
      state.setBrandKit(first.id, first.name);
    });
    return () => {
      cancelled = true;
    };
  }, [status]);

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

        <Sheet open={navOpen} onOpenChange={setNavOpen}>
          <SheetContent
            side="bottom"
            showCloseButton
            className="flex max-h-[min(88dvh,40rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0 md:hidden"
          >
            <SheetHeader className="shrink-0 px-3.5 py-2.5">
              <SheetTitle className="text-[13px] font-normal text-muted-foreground">
                {tn("studio")}
              </SheetTitle>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <StudioSidebar className="min-h-0 w-full bg-transparent pt-1" />
            </div>
          </SheetContent>
        </Sheet>

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background md:rounded-2xl md:bg-studio-panel p-2">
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

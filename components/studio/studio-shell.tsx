"use client";

import { useEffect, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { useBrandKitsQuery } from "@/lib/studio/query-hooks";
import { StudioHeader } from "@/components/studio/header/studio-header";
import { StudioMobileTabBar } from "@/components/studio/studio-mobile-tab-bar";
import { StudioSidebar } from "@/components/studio/sidebar/studio-sidebar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useInfinityStore } from "@/store/useInfinityStore";
import { useUiShallow, useUiStore } from "@/store/ui";
import { cn } from "@/lib/utils";

export function StudioShell({ children }: { children: ReactNode }) {
  const tn = useTranslations("studio.nav");
  const pathname = usePathname();
  const { status } = useSession();
  const { navOpen, sidebarCollapsed, sidebarReady } = useUiShallow((s) => ({
    navOpen: s.navOpen,
    sidebarCollapsed: s.sidebarCollapsed,
    sidebarReady: s.sidebarReady,
  }));
  const setNavOpen = useUiStore((s) => s.setNavOpen);
  const hydrateSidebar = useUiStore((s) => s.hydrateSidebar);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const brandKitsQuery = useBrandKitsQuery(status === "authenticated");

  useEffect(() => {
    hydrateSidebar();
  }, [hydrateSidebar]);

  /** Validate selected brand kit still exists — never auto-pick one. */
  useEffect(() => {
    if (!brandKitsQuery.data) return;
    const state = useInfinityStore.getState();
    if (!state.brandKitId) return;
    if (brandKitsQuery.data.some((row) => row.id === state.brandKitId)) return;
    state.setBrandKit(null, null);
  }, [brandKitsQuery.data]);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname, setNavOpen]);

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
            side="left"
            showCloseButton
            className="flex max-h-[calc(100dvh-1.5rem)] flex-col gap-0 overflow-hidden p-0 md:hidden"
          >
            <SheetHeader className="shrink-0 px-3.5 py-2.5">
              <SheetTitle className="text-[13px] font-normal text-muted-foreground">
                {tn("studio")}
              </SheetTitle>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3">
              <StudioSidebar className="min-h-0 w-full bg-transparent pt-1" />
            </div>
          </SheetContent>
        </Sheet>

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background p-0 md:rounded-2xl md:bg-studio-panel md:p-2">
            <StudioHeader
              onMenu={() => setNavOpen(true)}
              sidebarCollapsed={sidebarCollapsed}
              onToggleSidebar={toggleSidebar}
            />
            <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
              {children}
            </div>
            <StudioMobileTabBar />
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

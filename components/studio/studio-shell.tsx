"use client";

import { useEffect, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

import { useBrandKitsQuery } from "@/lib/studio/query-hooks";
import { StudioHeader } from "@/components/studio/header/studio-header";
import { StudioMobileNavSheet } from "@/components/studio/studio-mobile-nav-sheet";
import { StudioSidebar } from "@/components/studio/sidebar/studio-sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useInfinityStore } from "@/store/useInfinityStore";
import { useUiShallow, useUiStore } from "@/store/ui";
import { cn } from "@/lib/utils";

export function StudioShell({ children }: { children: ReactNode }) {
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

        <StudioMobileNavSheet open={navOpen} onOpenChange={setNavOpen} />

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background p-0 md:rounded-2xl md:bg-studio-panel md:p-2">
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

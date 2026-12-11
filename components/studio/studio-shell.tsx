"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { XIcon as X } from "@/components/icons/x";

import { AuthModal } from "@/components/auth";
import { StudioHeader } from "@/components/studio/header/studio-header";
import {
  StudioCreateProvider,
  useStudioCreate,
} from "@/components/studio/lib/use-studio-create";
import { StudioMobileNav } from "@/components/studio/studio-mobile-nav";
import { StudioSidebar } from "@/components/studio/sidebar/studio-sidebar";
import { StudioHelpFab } from "@/components/studio/ui/studio-help-fab";
import { mobileGlassDrawer } from "@/components/studio/ui/mobile-glass";
import { StudioPageMotion } from "@/components/studio/ui/studio-page-motion";
import { StudioUpgradeBanner } from "@/components/studio/ui/studio-upgrade-banner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const SIDEBAR_COLLAPSED_KEY = "deckva-studio-sidebar-collapsed";

export function StudioShell({ children }: { children: ReactNode }) {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <StudioCreateProvider onNeedAuth={() => setAuthOpen(true)}>
      <StudioShellInner onMenuAuth={() => setAuthOpen(true)}>
        {children}
      </StudioShellInner>
      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </StudioCreateProvider>
  );
}

function StudioShellInner({
  children,
  onMenuAuth,
}: {
  children: ReactNode;
  onMenuAuth: () => void;
}) {
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarReady, setSidebarReady] = useState(false);
  const create = useStudioCreate();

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

  useEffect(() => {
    const q = sidebarSearch.trim();
    const t = window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("studio:sidebar-search", { detail: { query: q } }),
      );
    }, q ? 180 : 0);
    return () => window.clearTimeout(t);
  }, [sidebarSearch]);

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
              : "w-[252px] opacity-100",
          )}
          aria-hidden={sidebarCollapsed || undefined}
          inert={sidebarCollapsed || undefined}
        >
          <StudioSidebar
            search={sidebarSearch}
            onSearchChange={setSidebarSearch}
            onBlank={create.openBlank}
            onTemplates={create.openCommunity}
          />
        </div>

        {navOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label={tn("closeMenu")}
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setNavOpen(false)}
            />
            <div
              className={cn(
                "absolute inset-y-2 left-0 flex w-[min(18.5rem,86vw)] flex-col overflow-hidden py-[max(0.5rem,env(safe-area-inset-top))] pl-[max(0.5rem,env(safe-area-inset-left))]",
              )}
            >
              <div
                className={cn(
                  "flex min-h-0 flex-1 flex-col overflow-hidden",
                  mobileGlassDrawer,
                )}
              >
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
                <StudioSidebar
                  className="min-h-0 w-full flex-1 bg-transparent"
                  search={sidebarSearch}
                  onSearchChange={setSidebarSearch}
                  onBlank={create.openBlank}
                  onTemplates={create.openCommunity}
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:gap-3">
          <StudioUpgradeBanner className="hidden md:block" />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background md:rounded-2xl md:bg-studio-panel">
            <StudioHeader
              onSignIn={onMenuAuth}
              onMenu={() => setNavOpen(true)}
              sidebarCollapsed={sidebarCollapsed}
              onToggleSidebar={toggleSidebar}
            />
            <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
              <StudioPageMotion>{children}</StudioPageMotion>
              <StudioHelpFab />
            </div>
            <StudioMobileNav
              drawerOpen={navOpen}
              onCreate={create.openBlank}
            />
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

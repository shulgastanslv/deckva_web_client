"use client";

import { MenuIcon as Menu } from "@/components/icons/menu";
import { PanelLeftOpenIcon as PanelLeftOpen } from "@/components/icons/panel-left-open";
import { useTranslations } from "next-intl";

import Logo from "@/components/logo/logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { controlSize } from "@/components/ui/control";
import { cn } from "@/lib/utils";

export function StudioHeader({
  onMenu,
  sidebarCollapsed,
  onToggleSidebar,
}: {
  onMenu?: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}) {
  const tn = useTranslations("studio.nav");
  const showCollapsedChrome = Boolean(sidebarCollapsed && onToggleSidebar);

  return (
    <header
      className={cn(
        "flex shrink-0 items-center gap-2 bg-background px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:rounded-t-2xl md:bg-studio-panel md:px-6 md:py-4",
        // Logo + collapse live in the sidebar; only keep chrome when collapsed or on mobile.
        !showCollapsedChrome && "md:hidden",
      )}
    >
      <div className="flex min-w-0 items-center gap-1 sm:gap-2">
        {onMenu ? (
          <button
            type="button"
            onClick={onMenu}
            aria-label={tn("openMenu")}
            className={cn(
              controlSize,
              "flex items-center justify-center rounded-md text-foreground md:hidden",
            )}
          >
            <Menu className="size-5 stroke-[1.5]" />
          </button>
        ) : null}

        {showCollapsedChrome ? (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onToggleSidebar}
                  aria-label={tn("showSidebar")}
                  aria-pressed={false}
                  className={cn(
                    controlSize,
                    "hidden items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground md:flex",
                  )}
                >
                  <PanelLeftOpen className="size-5 stroke-[1.5]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {tn("showSidebar")}
              </TooltipContent>
            </Tooltip>
            <Logo
              width={32}
              height={32}
              href="/studio"
              className="hidden shrink-0 hover:rotate-0 md:block"
            />
          </>
        ) : null}
      </div>
    </header>
  );
}

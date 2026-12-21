"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { MenuIcon as Menu } from "@/components/icons/menu";
import { PanelLeftOpenIcon as PanelLeftOpen } from "@/components/icons/panel-left-open";
import { GenerationQuotaButton } from "@/components/studio/header/generation-quota-button";
import { StudioHomeHeaderActions } from "@/components/studio/header/studio-home-header-actions";
import { NotificationsMenu } from "@/components/studio/notifications-menu";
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
  const pathname = usePathname();
  const showCollapsedChrome = Boolean(sidebarCollapsed && onToggleSidebar);
  const isHome = pathname === "/studio";
  // Always reserve the top row on home (actions). Elsewhere only when sidebar is collapsed / mobile.
  const showOnDesktop = showCollapsedChrome || isHome;

  return (
    <header
      className={cn(
        "flex h-12 shrink-0 items-center gap-2 bg-transparent px-3 pt-[max(0.25rem,env(safe-area-inset-top))] sm:h-14 sm:px-3.5 md:px-4",
        !showOnDesktop && "md:hidden",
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
            <span className="relative hidden size-9 shrink-0 overflow-hidden md:block">
              <Logo
                width={36}
                height={36}
                href="/studio"
                className="hover:rotate-0"
              />
            </span>
          </>
        ) : null}
        {isHome ? (
          <div className="hidden md:block">
            <GenerationQuotaButton />
          </div>
        ) : null}
      </div>

      <div className="ml-auto flex min-w-0 items-center justify-end gap-1 sm:gap-2">
        <NotificationsMenu
          className={cn(!sidebarCollapsed && "md:hidden")}
        />
        {isHome ? <StudioHomeHeaderActions /> : null}
      </div>
    </header>
  );
}

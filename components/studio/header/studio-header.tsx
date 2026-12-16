"use client";

import { useRouter } from "next/navigation";
import { MenuIcon as Menu } from "@/components/icons/menu";
import { PanelLeftCloseIcon as PanelLeftClose } from "@/components/icons/panel-left-close";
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
  const router = useRouter();
  const sidebarToggleLabel = sidebarCollapsed
    ? tn("showSidebar")
    : tn("hideSidebar");

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 bg-background px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:rounded-t-2xl md:bg-studio-panel md:px-6 md:py-4">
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
        {onToggleSidebar ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleSidebar}
                aria-label={sidebarToggleLabel}
                aria-pressed={!sidebarCollapsed}
                className={cn(
                  controlSize,
                  "hidden items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground md:flex",
                )}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="size-5 stroke-[1.5]" />
                ) : (
                  <PanelLeftClose className="size-5 stroke-[1.5]" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {sidebarToggleLabel}
            </TooltipContent>
          </Tooltip>
        ) : null}
        <button
          type="button"
          onClick={() => router.push("/studio")}
          aria-label={tn("studioHome")}
          className={cn(
            controlSize,
            "flex shrink-0 items-center justify-center transition-opacity hover:opacity-80",
          )}
        >
          <Logo
            width={36}
            height={36}
            href="/studio"
            className="shrink-0 hover:rotate-0"
          />
        </button>
      </div>
    </header>
  );
}

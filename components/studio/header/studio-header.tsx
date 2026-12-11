"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FilePlusIcon as FilePlus } from "@/components/icons/file-plus";
import { MenuIcon as Menu } from "@/components/icons/menu";
import { PanelLeftCloseIcon as PanelLeftClose } from "@/components/icons/panel-left-close";
import { PanelLeftOpenIcon as PanelLeftOpen } from "@/components/icons/panel-left-open";
import { useTranslations } from "next-intl";

import Logo from "@/components/logo/logo";
import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import { StudioNotifications } from "@/components/studio/header/studio-notifications";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { controlSize } from "@/components/ui/control";
import { cn } from "@/lib/utils";
import { KeyboardShortcutsMenu } from "./keyboard-shortcuts-menu";
import { PlanDropdown } from "./plan-dropdown";
import { InviteMembersDialog } from "./invite-members";

export function StudioHeader({
  onSignIn,
  onMenu,
  sidebarCollapsed,
  onToggleSidebar,
}: {
  onSignIn?: () => void;
  onMenu?: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}) {
  const t = useTranslations("common");
  const tn = useTranslations("studio.nav");
  const tCreate = useTranslations("studio.create");
  const router = useRouter();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const create = useStudioCreate();
  const sidebarToggleLabel = sidebarCollapsed
    ? tn("showSidebar")
    : tn("hideSidebar");

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 bg-background px-3.5 mt-2 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:rounded-2xl md:bg-studio-panel md:px-6 md:py-4">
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
          onClick={() => router.push("/")}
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
        {signedIn ? (
          <span data-tour="plan" className="inline-flex min-w-0 items-center">
            <PlanDropdown />
          </span>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <div className="hidden items-center gap-2 md:flex">
          <KeyboardShortcutsMenu />
          {signedIn ? (
            <Button
              type="button"
              variant="default"
              size="sm"
              data-tour="create"
              className="rounded-md px-3.5 text-[13px] font-medium"
              onClick={create.openBlank}
            >
              <FilePlus className="size-5 stroke-[1.5]" />
              {tCreate("blankProject")}
            </Button>
          ) : null}
          <InviteMembersDialog />
        </div>
        <StudioNotifications />

        {!signedIn ? (
          <Button
            type="button"
            variant="secondary"
            className="rounded-md border-none bg-muted/40 px-3 text-[13px] font-medium shadow-none hover:bg-muted/60 sm:px-3.5"
            onClick={onSignIn}
          >
            {t("signIn")}
          </Button>
        ) : (
          <StudioUserNav />
        )}
      </div>
    </header>
  );
}

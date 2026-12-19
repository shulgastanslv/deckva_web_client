"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ArrowUpDownIcon as ArrowUpDown } from "@/components/icons/arrow-up-down";
import { CalendarIcon as Calendar } from "@/components/icons/calendar";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { GripIcon as Grip } from "@/components/icons/grip";
import { SlidersIcon as Sliders } from "@/components/icons/sliders";
import { SquarePenIcon as SquarePen } from "@/components/icons/square-pen";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { controlSize } from "@/components/ui/control";
import { studioEditorPath } from "@/lib/keys";
import { cn } from "@/lib/utils";

import {
  menuIcon,
  menuItem,
  menuShell,
  type ListScope,
  type ShowMode,
  type SortMode,
} from "@/components/studio/sidebar/studio-recent-canvases-chrome";

export function RecentsSectionHeader({
  scope,
  sortMode,
  showMode,
  onScopeChange,
  onSortChange,
  onShowChange,
}: {
  scope: ListScope;
  sortMode: SortMode;
  showMode: ShowMode;
  onScopeChange: (scope: ListScope) => void;
  onSortChange: (mode: SortMode) => void;
  onShowChange: (mode: ShowMode) => void;
}) {
  const t = useTranslations("studio");
  const tCreate = useTranslations("studio.create");
  const router = useRouter();

  const scopeLabel =
    scope === "pinned"
      ? t("pinnedCanvases")
      : scope === "all"
        ? t("allCanvases")
        : t("recentCanvases");

  return (
    <div className="mb-1.5 flex items-center gap-1 px-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex min-w-0 items-center gap-0.5 rounded-md px-1.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
          >
            <span className="truncate">{scopeLabel}</span>
            <ChevronDown className="size-3.5 shrink-0 stroke-[1.5]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" sideOffset={6} className={menuShell}>
          <DropdownMenuItem
            className={menuItem}
            onSelect={() => onScopeChange("recents")}
          >
            <span className="flex size-4 shrink-0 items-center justify-center">
              {scope === "recents" ? (
                <Check className="size-3.5 stroke-[1.5]" />
              ) : null}
            </span>
            {t("recentCanvases")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={menuItem}
            onSelect={() => onScopeChange("pinned")}
          >
            <span className="flex size-4 shrink-0 items-center justify-center">
              {scope === "pinned" ? (
                <Check className="size-3.5 stroke-[1.5]" />
              ) : null}
            </span>
            {t("pinnedCanvases")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={menuItem}
            onSelect={() => onScopeChange("all")}
          >
            <span className="flex size-4 shrink-0 items-center justify-center">
              {scope === "all" ? (
                <Check className="size-3.5 stroke-[1.5]" />
              ) : null}
            </span>
            {t("allCanvases")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="ml-auto flex items-center gap-0.5">
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={t("sortBy")}
                  className={cn(
                    controlSize,
                    "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground",
                  )}
                >
                  <Sliders className="size-5 stroke-[1.5]" />
                </button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t("sortBy")}
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            className={menuShell}
          >
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={menuItem}>
                <ArrowUpDown className={menuIcon} />
                <span className="flex-1">{t("sortBy")}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={menuShell}>
                <DropdownMenuItem
                  className={menuItem}
                  onSelect={() => onSortChange("updated")}
                >
                  <Calendar className={menuIcon} />
                  <span className="flex-1">{t("sortLastUpdated")}</span>
                  {sortMode === "updated" ? (
                    <Check className="size-3.5 stroke-[1.5]" />
                  ) : null}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={menuItem}
                  onSelect={() => onSortChange("manual")}
                >
                  <Grip className={menuIcon} />
                  <span className="flex-1">{t("sortManual")}</span>
                  {sortMode === "manual" ? (
                    <Check className="size-3.5 stroke-[1.5]" />
                  ) : null}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={menuItem}>
                <Eye className={menuIcon} />
                <span className="flex-1">{t("showList")}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={menuShell}>
                <DropdownMenuItem
                  className={menuItem}
                  onSelect={() => onShowChange("all")}
                >
                  <span className="flex-1">{t("showAll")}</span>
                  {showMode === "all" ? (
                    <Check className="size-3.5 stroke-[1.5]" />
                  ) : null}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={menuItem}
                  onSelect={() => onShowChange("pinned")}
                >
                  <span className="flex-1">{t("showPinned")}</span>
                  {showMode === "pinned" ? (
                    <Check className="size-3.5 stroke-[1.5]" />
                  ) : null}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={menuItem}
                  onSelect={() => onShowChange("recents")}
                >
                  <span className="flex-1">{t("showRecents")}</span>
                  {showMode === "recents" ? (
                    <Check className="size-3.5 stroke-[1.5]" />
                  ) : null}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={tCreate("newChat")}
              onClick={() => {
                void (async () => {
                  const { createEmptyCanvas } = await import("@/actions/canvas");
                  const result = await createEmptyCanvas({
                    title: tCreate("newChat"),
                    isPublic: false,
                  });
                  if (result.success === false) {
                    toast.error(result.error);
                    return;
                  }
                  router.push(studioEditorPath(result.id));
                })();
              }}
              className={cn(
                controlSize,
                "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <SquarePen className="size-5 stroke-[1.5]" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            {tCreate("newChat")}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { CompassIcon as Compass } from "@/components/icons/compass";
import { FileJsonIcon as FileJson } from "@/components/icons/file-json";
import { FilePlusIcon as FilePlus } from "@/components/icons/file-plus";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { PlugIcon } from "@/components/icons/plug";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const itemClass =
  "cursor-pointer gap-3 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

function FigmaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 36" className={className} aria-hidden>
      <path fill="#F24E1E" d="M0 6a6 6 0 0 1 6-6h6v12H6A6 6 0 0 1 0 6Z" />
      <path fill="#FF7262" d="M12 0h6a6 6 0 0 1 0 12h-6V0Z" />
      <path fill="#A259FF" d="M0 18a6 6 0 0 1 6-6h6v12H6a6 6 0 0 1-6-6Z" />
      <path fill="#1ABCFE" d="M18 12a6 6 0 1 0 0 12 6 6 0 1 0 0-12Z" />
      <path fill="#0ACF83" d="M6 36a6 6 0 0 0 6-6v-6H6a6 6 0 0 0 0 12Z" />
    </svg>
  );
}

export function StudioCreateMenu({
  onBlank,
  onFigmaImport,
  onJsonImport,
  onTemplates,
  onBrandKit,
  onConnectors,
  className,
  label,
  leading,
  align = "end",
  triggerClassName,
}: {
  onBlank?: () => void;
  onFigmaImport?: () => void;
  onJsonImport?: () => void;
  onTemplates: () => void;
  onBrandKit?: () => void;
  onConnectors?: () => void;
  className?: string;
  label?: string;
  leading?: ReactNode;
  align?: "start" | "center" | "end";
  triggerClassName?: string;
}) {
  const t = useTranslations("studio.create");
  const triggerLabel = label ?? t("create");
  const hasStartActions = Boolean(onBlank || onFigmaImport || onJsonImport);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size="sm"
          className={cn(
            "rounded-md border-none bg-muted/40 px-3.5 text-[13px] font-normal shadow-none hover:bg-muted/60 data-[state=open]:bg-muted/60",
            triggerClassName,
            className,
          )}
        >
          {leading}
          {triggerLabel}
          <ChevronDown className="size-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={8}
        className="w-56 rounded-2xl p-1.5"
      >
        {onFigmaImport ? (
          <DropdownMenuItem className={itemClass} onClick={onFigmaImport}>
            <FigmaMark className="h-5 w-[14px] shrink-0" />
            {t("importFigma")}
          </DropdownMenuItem>
        ) : null}

        {onJsonImport ? (
          <DropdownMenuItem className={itemClass} onClick={onJsonImport}>
            <FileJson className="size-4 text-muted-foreground" />
            {t("importJson")}
          </DropdownMenuItem>
        ) : null}

        {onBlank ? (
          <DropdownMenuItem className={itemClass} onClick={onBlank}>
            <FilePlus className="size-4 text-muted-foreground" />
            {t("blankProject")}
          </DropdownMenuItem>
        ) : null}

        {hasStartActions ? (
          <DropdownMenuSeparator className="my-1.5" />
        ) : null}

        {onBrandKit ? (
          <DropdownMenuItem className={itemClass} onClick={onBrandKit}>
            <Palette className="size-4 text-muted-foreground" />
            {t("brandKit")}
          </DropdownMenuItem>
        ) : null}

        {onConnectors ? (
          <DropdownMenuItem className={itemClass} onClick={onConnectors}>
            <PlugIcon className="size-4 text-muted-foreground" />
            {t("connectors")}
          </DropdownMenuItem>
        ) : null}

        <DropdownMenuItem className={itemClass} onClick={onTemplates}>
          <Compass className="size-4 text-muted-foreground" />
          {t("exploreCommunity")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

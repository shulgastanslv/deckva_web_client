"use client";

import type { ReactNode } from "react";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { CompassIcon as Compass } from "@/components/icons/compass";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { PlugIcon } from "@/components/icons/plug";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const itemClass =
  "cursor-pointer gap-3 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

export function StudioCreateMenu({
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

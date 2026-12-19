"use client";

import type { ReactNode } from "react";

import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { chip, menuPanel } from "./chrome";

export function ChipSelect({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn(chip, className)}>
          <span className="max-w-[7.5rem] truncate">{label}</span>
          <ChevronDown className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="center"
        sideOffset={8}
        className={menuPanel}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

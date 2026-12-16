"use client";

import { ArrowUpDownIcon as ArrowUpDown } from "@/components/icons/arrow-up-down";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { Grid2x2Icon as Grid2x2 } from "@/components/icons/grid-2x2";
import { LayoutListIcon as LayoutList } from "@/components/icons/layout-list";
import { controlH, controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type StudioSortKey =
  | "lastEdited"
  | "lastOpened"
  | "lastCreated"
  | "alphabetical";

export type StudioViewMode = "grid" | "list";

export type StudioSortOption = {
  id: StudioSortKey;
  label: string;
};

type StudioListToolbarProps = {
  sort: StudioSortKey;
  sortOptions: StudioSortOption[];
  onSortChange: (sort: StudioSortKey) => void;
  sortAsc: boolean;
  onSortAscChange: (asc: boolean) => void;
  view: StudioViewMode;
  onViewChange: (view: StudioViewMode) => void;
  gridLabel: string;
  listLabel: string;
  sortDirectionLabel: string;
  className?: string;
};

export function StudioListToolbar({
  sort,
  sortOptions,
  onSortChange,
  sortAsc,
  onSortAscChange,
  view,
  onViewChange,
  gridLabel,
  listLabel,
  sortDirectionLabel,
  className,
}: StudioListToolbarProps) {
  const activeLabel =
    sortOptions.find((opt) => opt.id === sort)?.label ?? sortOptions[0]?.label;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              controlH,
              "inline-flex items-center gap-1.5 rounded-md px-2.5 text-[13px] font-normal text-foreground hover:bg-muted/40",
            )}
          >
            <span className="truncate">{activeLabel}</span>
            <ChevronDown className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="min-w-44 rounded-2xl border-0 bg-popover p-1.5 shadow-sm dark:border dark:border-border/50"
        >
          {sortOptions.map((opt) => (
            <DropdownMenuItem
              key={opt.id}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
              onSelect={() => onSortChange(opt.id)}
            >
              {opt.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        type="button"
        aria-label={sortDirectionLabel}
        aria-pressed={sortAsc}
        onClick={() => onSortAscChange(!sortAsc)}
        className={cn(
          controlSize,
          "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground",
        )}
      >
        <ArrowUpDown className="size-5 stroke-[1.5]" />
      </button>

      <div className="ml-0.5 flex items-center gap-0.5 rounded-md bg-muted/40 p-0.5">
        <button
          type="button"
          aria-pressed={view === "grid"}
          onClick={() => onViewChange("grid")}
          className={cn(
            controlH,
            "inline-flex items-center gap-1.5 rounded-md px-2.5 text-[13px] font-normal transition-colors",
            view === "grid"
              ? "bg-background text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Grid2x2 className="size-5 stroke-[1.5]" />
          <span>{gridLabel}</span>
        </button>
        <button
          type="button"
          aria-pressed={view === "list"}
          onClick={() => onViewChange("list")}
          className={cn(
            controlH,
            "inline-flex items-center gap-1.5 rounded-md px-2.5 text-[13px] font-normal transition-colors",
            view === "list"
              ? "bg-background text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LayoutList className="size-5 stroke-[1.5]" />
          <span>{listLabel}</span>
        </button>
      </div>
    </div>
  );
}

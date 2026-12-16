"use client";

import { useState } from "react";
import { FilePlusIcon as FilePlus } from "@/components/icons/file-plus";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon } from "@/components/icons/search";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const itemClass =
  "cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

export function StudioSidebarSearch({
  search,
  onSearchChange,
  onBlank,
  onTemplates,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  onBlank: () => void;
  onTemplates?: () => void;
}) {
  const tc = useTranslations("common");
  const t = useTranslations("studio");
  const tCreate = useTranslations("studio.create");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-1.5 px-3 pb-3">
      <div className="relative min-w-0 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={tc("search")}
          className="rounded-md border-none bg-muted/40 pl-10 text-[13px] shadow-none placeholder:text-muted-foreground hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/20"
        />
      </div>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label={tCreate("create")}
            aria-expanded={open}
            className={cn(
              controlSize,
              "shrink-0 rounded-md border-none bg-muted/40 text-foreground shadow-none hover:bg-muted/60 data-[state=open]:bg-muted/60",
            )}
          >
            <Plus className="size-5 stroke-[1.5]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          side="bottom"
          sideOffset={8}
          collisionPadding={12}
          className="z-[100] w-auto min-w-[13.5rem] rounded-2xl p-1.5"
        >
          <DropdownMenuItem
            className={itemClass}
            onSelect={(event) => {
              event.preventDefault();
              setOpen(false);
              onBlank();
            }}
          >
            <FilePlus className="size-4 stroke-[1.5] text-muted-foreground" />
            {t("blankCarousel")}
          </DropdownMenuItem>
          {onTemplates ? (
            <DropdownMenuItem
              className={itemClass}
              onSelect={(event) => {
                event.preventDefault();
                setOpen(false);
                onTemplates();
              }}
            >
              <LayoutTemplate className="size-4 stroke-[1.5] text-muted-foreground" />
              {tCreate("fromTemplate")}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

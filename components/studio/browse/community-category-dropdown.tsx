"use client";

import { useMemo, useState } from "react";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { SearchIcon as Search } from "@/components/icons/search";
import { useTranslations } from "next-intl";

import { COMMUNITY_CATEGORIES } from "@/lib/community/categories";
import { Button } from "@/components/ui/button";
import { controlH } from "@/components/ui/control";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function CommunityCategoryDropdown({
  value,
  onChange,
  includeAll = true,
  fullWidth = false,
  placeholder,
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  includeAll?: boolean;
  fullWidth?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const t = useTranslations("studio.browse");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [...COMMUNITY_CATEGORIES];
    return COMMUNITY_CATEGORIES.filter((cat) =>
      cat.toLowerCase().includes(q),
    );
  }, [query]);

  const label =
    value === "all"
      ? t("allCategories")
      : value || placeholder || t("allCategories");

  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
 className={cn(
            "rounded-md border-none bg-muted/40 px-3 text-[13px] font-normal shadow-none hover:bg-muted/60 data-[state=open]:bg-muted/60",
            fullWidth ? "w-full justify-between" : "max-w-[200px]",
            className,
          )}
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {label}
          </span>
          <ChevronDown className="ml-1 size-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className={cn(
          "overflow-hidden rounded-2xl p-0",
          fullWidth
            ? "w-[var(--radix-popover-trigger-width)]"
            : "w-[min(18rem,calc(100vw-2rem))]",
        )}
      >
        <div className="border-b border-border/40 px-3.5 py-2.5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
            {t("category")}
          </p>
        </div>
        <div className="relative border-b border-border/40 px-2 py-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("filterCategories")}
            className={cn(
              controlH,
              "w-full rounded-md bg-muted/40 pr-3 pl-10 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:bg-muted/50",
            )}
          />
        </div>

        <div
          data-scroll-lock-scrollable=""
          onWheel={(event) => event.stopPropagation()}
          className="max-h-[min(18rem,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin]"
        >
          {includeAll ? (
            <button
              type="button"
              onClick={() => pick("all")}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2.5 font-normal text-left text-[13px] transition-colors",
                value === "all"
                  ? "bg-muted/50 text-foreground"
                  : "text-foreground hover:bg-muted/40",
              )}
            >
              <Check
                className={cn(
                  "size-3.5 shrink-0",
                  value === "all" ? "opacity-100" : "opacity-0",
                )}
              />
              {t("allCategories")}
            </button>
          ) : null}

          {filtered.length === 0 ? (
            <p className="px-3 py-3 text-[12px] text-muted-foreground">
              {t("noCategories")}
            </p>
          ) : (
            filtered.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => pick(cat)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2.5 font-normal text-left text-[13px] transition-colors",
                  value === cat
                    ? "bg-muted/50 text-foreground"
                    : "text-foreground hover:bg-muted/40",
                )}
              >
                <Check
                  className={cn(
                    "size-3.5 shrink-0",
                    value === cat ? "opacity-100" : "opacity-0",
                  )}
                />
                {cat}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

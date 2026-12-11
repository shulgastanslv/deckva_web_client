"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpDownIcon as ArrowUpDown } from "@/components/icons/arrow-up-down";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { SearchIcon as Search } from "@/components/icons/search";
import { StarIcon as Star } from "@/components/icons/star";
import { XIcon as X } from "@/components/icons/x";

import {
  COMMUNITY_ASPECT_OPTIONS,
  COMMUNITY_CATEGORIES,
  COMMUNITY_LENGTH_OPTIONS,
  COMMUNITY_SORT_OPTIONS,
  type CommunityAspectId,
  type CommunityLengthId,
  type CommunitySortId,
} from "@/lib/community/categories";
import { Button } from "@/components/ui/button";
import { controlH } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type CommunityBrowseFilters = {
  category: string;
  aspect: CommunityAspectId;
  length: CommunityLengthId;
  sort: CommunitySortId;
  /** Bookmarked templates only. */
  starred: boolean;
};

const DEFAULT_FILTERS: CommunityBrowseFilters = {
  category: "all",
  aspect: "all",
  length: "all",
  sort: "newest",
  starred: false,
};

function triggerClass(active: boolean, className?: string) {
  return cn(
    "rounded-md border-none px-3 text-[13px] font-normal shadow-none",
    active
      ? "bg-muted/60 text-foreground hover:bg-muted/70 data-[state=open]:bg-muted/70"
      : "bg-muted/40 text-foreground hover:bg-muted/60 data-[state=open]:bg-muted/60",
    className,
  );
}

function MenuCheck({ on }: { on: boolean }) {
  return (
    <Check
      className={cn("size-3.5 shrink-0 stroke-[1.5]", on ? "opacity-100" : "opacity-0")}
    />
  );
}

function FilterDropdown({
  label,
  valueLabel,
  active,
  icon,
  children,
  align = "end",
  contentClassName,
}: {
  label: string;
  valueLabel: string;
  active: boolean;
  icon?: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  contentClassName?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={triggerClass(active, "max-w-[11rem] gap-1.5")}>
          {icon ? (
            <span className="hidden text-muted-foreground sm:inline-flex [&_svg]:size-4">
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 truncate">{valueLabel}</span>
          <ChevronDown className="size-3.5 shrink-0 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={6}
        className={cn("w-56 overflow-hidden rounded-2xl p-0 text-[13px]", contentClassName)}
      >
        <div className="border-b border-border/40 px-3.5 py-2.5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
            {label}
          </p>
        </div>
        <div className="p-1.5">{children}</div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CommunityBrowseFiltersBar({
  value,
  onChange,
  className,
}: {
  value: CommunityBrowseFilters;
  onChange: (next: CommunityBrowseFilters) => void;
  className?: string;
}) {
  const t = useTranslations("studio.browse");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState("");

  const sortLabels: Record<CommunitySortId, string> = {
    newest: t("sortNewest"),
    likes: t("sortLikes"),
    updated: t("sortUpdated"),
    oldest: t("sortOldest"),
    alphabetical: t("sortAZ"),
  };

  const aspectLabels: Record<CommunityAspectId, string> = {
    all: t("allFormats"),
    "1:1": `${t("ratioSquare")} · 1:1`,
    "4:5": `${t("ratioPortrait")} · 4:5`,
    "9:16": `${t("ratioStory")} · 9:16`,
    "16:9": `${t("ratioWide")} · 16:9`,
  };

  const aspectShort: Record<CommunityAspectId, string> = {
    all: t("colFormat"),
    "1:1": "1:1",
    "4:5": "4:5",
    "9:16": "9:16",
    "16:9": "16:9",
  };

  const lengthLabels: Record<CommunityLengthId, string> = {
    all: t("lengthAll"),
    short: t("lengthShort"),
    medium: t("lengthMedium"),
    long: t("lengthLong"),
  };

  const lengthShort: Record<CommunityLengthId, string> = {
    all: t("length"),
    short: "1–5",
    medium: "6–10",
    long: "11+",
  };

  const categoryLabel =
    value.category === "all" ? t("category") : value.category;

  const filteredCategories = useMemo(() => {
    const q = categoryQuery.trim().toLowerCase();
    if (!q) return [...COMMUNITY_CATEGORIES];
    return COMMUNITY_CATEGORIES.filter((cat) => cat.toLowerCase().includes(q));
  }, [categoryQuery]);

  const dirty =
    value.category !== DEFAULT_FILTERS.category ||
    value.aspect !== DEFAULT_FILTERS.aspect ||
    value.length !== DEFAULT_FILTERS.length ||
    value.sort !== DEFAULT_FILTERS.sort ||
    value.starred !== DEFAULT_FILTERS.starred;

  const clear = () => onChange({ ...DEFAULT_FILTERS });

  return (
    <div className={cn("flex flex-nowrap items-center gap-2", className)}>
      <Button
        type="button"
        variant="ghost"
        aria-pressed={value.starred}
        onClick={() => onChange({ ...value, starred: !value.starred })}
        className={triggerClass(value.starred, "gap-1.5")}
      >
        <Star
          className={cn(
            "size-4 shrink-0 stroke-[1.5]",
            value.starred ? "text-amber-500" : "text-muted-foreground",
          )}
          variant={value.starred ? "solid" : "outline"}
        />
        <span className="hidden sm:inline">{t("starredFilter")}</span>
      </Button>

      <FilterDropdown
        label={t("sort")}
        valueLabel={sortLabels[value.sort]}
        active={value.sort !== "newest"}
        icon={<ArrowUpDown className="stroke-[1.5]" />}
      >
        {COMMUNITY_SORT_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.id}
            onSelect={() => onChange({ ...value, sort: option.id })}
            className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
          >
            <MenuCheck on={value.sort === option.id} />
            {sortLabels[option.id]}
          </DropdownMenuItem>
        ))}
      </FilterDropdown>

      <FilterDropdown
        label={t("colFormat")}
        valueLabel={aspectShort[value.aspect]}
        active={value.aspect !== "all"}
      >
        {COMMUNITY_ASPECT_OPTIONS.map((id) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => onChange({ ...value, aspect: id })}
            className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
          >
            <MenuCheck on={value.aspect === id} />
            {aspectLabels[id]}
          </DropdownMenuItem>
        ))}
      </FilterDropdown>

      <FilterDropdown
        label={t("length")}
        valueLabel={lengthShort[value.length]}
        active={value.length !== "all"}
        icon={<Layers className="stroke-[1.5]" />}
      >
        {COMMUNITY_LENGTH_OPTIONS.map((id) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => onChange({ ...value, length: id })}
            className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
          >
            <MenuCheck on={value.length === id} />
            {lengthLabels[id]}
          </DropdownMenuItem>
        ))}
      </FilterDropdown>

      <Popover
        open={categoryOpen}
        onOpenChange={(next) => {
          setCategoryOpen(next);
          if (!next) setCategoryQuery("");
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className={triggerClass(value.category !== "all", "max-w-[11rem]")}
          >
            <span className="min-w-0 truncate">{categoryLabel}</span>
            <ChevronDown className="ml-1 size-3.5 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={6}
          className="w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-0"
        >
          <div className="border-b border-border/40 px-3.5 py-2.5">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
              {t("category")}
            </p>
          </div>
          <div className="relative border-b border-border/40 px-2 py-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={categoryQuery}
              onChange={(e) => setCategoryQuery(e.target.value)}
              placeholder={t("filterCategories")}
              autoFocus
              className={cn(
                controlH,
                "w-full rounded-md bg-muted/40 pr-3 pl-9 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:bg-muted/50",
              )}
            />
          </div>
          <div
            data-scroll-lock-scrollable=""
            onWheel={(event) => event.stopPropagation()}
            className="max-h-[min(18rem,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin]"
          >
            <button
              type="button"
              onClick={() => {
                onChange({ ...value, category: "all" });
                setCategoryOpen(false);
                setCategoryQuery("");
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left text-[13px] font-normal transition-colors",
                value.category === "all"
                  ? "bg-muted/50 text-foreground"
                  : "text-foreground hover:bg-muted/40",
              )}
            >
              <MenuCheck on={value.category === "all"} />
              {t("allCategories")}
            </button>

            {filteredCategories.length === 0 ? (
              <p className="px-3 py-3 text-[12px] text-muted-foreground">
                {t("noCategories")}
              </p>
            ) : (
              filteredCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onChange({ ...value, category: cat });
                    setCategoryOpen(false);
                    setCategoryQuery("");
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left text-[13px] font-normal transition-colors",
                    value.category === cat
                      ? "bg-muted/50 text-foreground"
                      : "text-foreground hover:bg-muted/40",
                  )}
                >
                  <MenuCheck on={value.category === cat} />
                  {cat}
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      {dirty ? (
        <Button
          type="button"
          variant="ghost"
          aria-label={t("clearFilters")}
          onClick={clear}
          className="rounded-md border-none bg-transparent px-2.5 text-[13px] font-normal text-muted-foreground shadow-none hover:bg-muted/40 hover:text-foreground"
        >
          <X className="size-3.5 stroke-[1.5]" />
          <span className="hidden sm:inline">{t("clearFilters")}</span>
        </Button>
      ) : null}
    </div>
  );
}

export { DEFAULT_FILTERS as COMMUNITY_DEFAULT_FILTERS };

"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { GridIcon as LayoutGrid } from "@/components/icons/grid";
import { MonitorIcon as Monitor } from "@/components/icons/monitor";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { SquareIcon as Square } from "@/components/icons/square";

import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_CATEGORY_PREVIEW,
  COMMUNITY_SORT_OPTIONS,
  type CommunityAspectId,
  type CommunityLengthId,
  type CommunitySortId,
} from "@/lib/community/categories";
import { cn } from "@/lib/utils";

export type CommunityFilters = {
  aspect: CommunityAspectId;
  categories: string[];
  length: CommunityLengthId;
  sort: CommunitySortId;
};

function FilterSection({
  id,
  title,
  defaultOpen = true,
  children,
}: {
  id: string;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section data-filter-section={id} className="border-b border-border/40 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-md px-1 py-2.5 text-left transition-colors hover:bg-muted/30"
      >
        <span className="text-[13px] font-medium tracking-tight text-foreground">
          {title}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-150 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-0.5 pb-3 pt-0.5">{children}</div>
        </div>
      </div>
    </section>
  );
}

function RadioRow({
  selected,
  label,
  icon,
  onSelect,
}: {
  selected: boolean;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[13px] font-normal transition-colors",
        selected
          ? "bg-muted/50 text-foreground"
          : "text-foreground/80 hover:bg-muted/35 hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-full border",
          selected
            ? "border-primary bg-primary"
            : "border-muted-foreground/35 bg-transparent",
        )}
        aria-hidden
      >
        {selected ? (
          <span className="size-1.5 rounded-full bg-primary-foreground" />
        ) : null}
      </span>
      {icon ? (
        <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}

function CheckRow({
  selected,
  label,
  onToggle,
}: {
  selected: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[13px] font-normal transition-colors",
        selected
          ? "bg-muted/50 text-foreground"
          : "text-foreground/80 hover:bg-muted/35 hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-md border",
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/35 bg-transparent",
        )}
        aria-hidden
      >
        {selected ? <Check className="size-3 stroke-[2.5]" /> : null}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}

export function CommunityFiltersPanel({
  value,
  onChange,
  className,
}: {
  value: CommunityFilters;
  onChange: (next: CommunityFilters) => void;
  className?: string;
}) {
  const t = useTranslations("studio.browse");
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);

  const aspectLabels: Record<CommunityAspectId, string> = {
    all: t("allFormats"),
    "1:1": t("ratioSquare"),
    "4:5": t("ratioPortrait"),
    "9:16": t("ratioStory"),
    "16:9": t("ratioWide"),
  };

  const lengthLabels: Record<CommunityLengthId, string> = {
    all: t("lengthAll"),
    short: t("lengthShort"),
    medium: t("lengthMedium"),
    long: t("lengthLong"),
  };

  const sortLabels: Record<CommunitySortId, string> = {
    newest: t("sortNewest"),
    likes: t("sortLikes"),
    updated: t("sortUpdated"),
    oldest: t("sortOldest"),
    alphabetical: t("sortAZ"),
  };

  const aspectIcons: Partial<Record<CommunityAspectId, ReactNode>> = {
    all: <LayoutGrid className="size-5 stroke-[1.5]" />,
    "1:1": <Square className="size-5 stroke-[1.5]" />,
    "4:5": <Square className="size-5 scale-y-110 stroke-[1.5]" />,
    "9:16": <Smartphone className="size-5 stroke-[1.5]" />,
    "16:9": <Monitor className="size-5 stroke-[1.5]" />,
  };

  const visibleCategories = useMemo(() => {
    if (categoriesExpanded) return [...COMMUNITY_CATEGORIES];
    return COMMUNITY_CATEGORIES.slice(0, COMMUNITY_CATEGORY_PREVIEW);
  }, [categoriesExpanded]);

  const hiddenCount = Math.max(
    0,
    COMMUNITY_CATEGORIES.length - COMMUNITY_CATEGORY_PREVIEW,
  );

  const hasActive =
    value.aspect !== "all" ||
    value.categories.length > 0 ||
    value.length !== "all" ||
    value.sort !== "newest";

  const toggleCategory = (cat: string) => {
    const next = value.categories.includes(cat)
      ? value.categories.filter((c) => c !== cat)
      : [...value.categories, cat];
    onChange({ ...value, categories: next });
  };

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex items-center justify-between gap-2 px-1 pb-2 pt-1">
        <h2 className="text-[13px] font-medium tracking-tight text-foreground">
          {t("filters")}
        </h2>
        {hasActive ? (
          <button
            type="button"
            onClick={() =>
              onChange({
                aspect: "all",
                categories: [],
                length: "all",
                sort: "newest",
              })
            }
            className="rounded-md px-2 py-1 text-[12px] font-normal text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            {t("clearFilters")}
          </button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]">
        <FilterSection id="format" title={t("colFormat")}>
          {(
            ["all", "1:1", "4:5", "9:16", "16:9"] as const
          ).map((id) => (
            <RadioRow
              key={id}
              selected={value.aspect === id}
              label={aspectLabels[id]}
              icon={aspectIcons[id]}
              onSelect={() => onChange({ ...value, aspect: id })}
            />
          ))}
        </FilterSection>

        <FilterSection id="category" title={t("category")}>
          {visibleCategories.map((cat) => (
            <CheckRow
              key={cat}
              selected={value.categories.includes(cat)}
              label={cat}
              onToggle={() => toggleCategory(cat)}
            />
          ))}
          {hiddenCount > 0 ? (
            <button
              type="button"
              onClick={() => setCategoriesExpanded((v) => !v)}
              className="mt-1 rounded-md px-2 py-2 text-left text-[13px] font-normal text-primary transition-colors hover:bg-muted/30"
            >
              {categoriesExpanded
                ? t("showLessCategories")
                : t("showMoreCategories", { n: hiddenCount })}
            </button>
          ) : null}
        </FilterSection>

        <FilterSection id="length" title={t("length")}>
          {(
            ["all", "short", "medium", "long"] as const
          ).map((id) => (
            <RadioRow
              key={id}
              selected={value.length === id}
              label={lengthLabels[id]}
              onSelect={() => onChange({ ...value, length: id })}
            />
          ))}
        </FilterSection>

        <FilterSection id="sort" title={t("sort")}>
          {COMMUNITY_SORT_OPTIONS.map((option) => (
            <RadioRow
              key={option.id}
              selected={value.sort === option.id}
              label={sortLabels[option.id]}
              onSelect={() => onChange({ ...value, sort: option.id })}
            />
          ))}
        </FilterSection>
      </div>
    </div>
  );
}

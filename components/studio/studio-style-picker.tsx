"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import type { AiStyleInfo } from "@/actions/generate-canvas";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronsUpDownIcon as ChevronsUpDown } from "@/components/icons/chevrons-up-down";
import { SearchIcon as Search } from "@/components/icons/search";
import { sidebarSelectTrigger } from "@/components/studio/ui/sidebar-ui";
import { Button } from "@/components/ui/button";
import { controlField } from "@/components/ui/control";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  normalizeStyleKey,
  titleCaseStyleLabel,
} from "@/lib/studio/ai-style-label";
import { cn } from "@/lib/utils";

export const STYLE_AUTO = "__auto__";

export function StudioStylePicker({
  value,
  styles,
  loading = false,
  disabled = false,
  onChange,
}: {
  value: string;
  styles: AiStyleInfo[];
  loading?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("studio.prompt");
  const tStyles = useTranslations("infinity.generate");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const styleLabel = (name: string) => {
    const key = normalizeStyleKey(name);
    if (tStyles.has(`styleLabels.${key}`)) {
      return tStyles(`styleLabels.${key}`);
    }
    return titleCaseStyleLabel(name);
  };

  const selected =
    value === STYLE_AUTO
      ? null
      : styles.find((item) => item.name === value) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return styles;
    return styles.filter((item) => {
      const name = item.name.toLowerCase();
      const label = styleLabel(item.name).toLowerCase();
      const description = (item.description ?? "").toLowerCase();
      return name.includes(q) || label.includes(q) || description.includes(q);
    });
  }, [query, styles, tStyles]);

  const triggerLabel = loading
    ? t("loadingStyles")
    : selected
      ? styleLabel(selected.name)
      : t("styleAuto");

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
          type="button"
          variant="secondary"
          disabled={disabled || loading}
          aria-expanded={open}
          className={cn(
            controlField,
            sidebarSelectTrigger,
            "inline-flex w-full items-center justify-between gap-2 font-normal shadow-none",
          )}
        >
          <span className="min-w-0 flex-1 truncate text-left leading-none">
            {triggerLabel}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] rounded-2xl p-2"
      >
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchStyles")}
            className="rounded-md border-none bg-muted/40 pl-9 text-[13px] shadow-none"
            autoFocus
          />
        </div>

        <div className="max-h-64 overflow-y-auto">
          {!query.trim() ? (
            <button
              type="button"
              onClick={() => pick(STYLE_AUTO)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] font-normal transition-colors",
                "hover:bg-muted/50",
                value === STYLE_AUTO && "bg-muted/40",
              )}
            >
              <span className="min-w-0 flex-1 truncate">{t("styleAuto")}</span>
              {value === STYLE_AUTO ? (
                <Check className="size-4 shrink-0 stroke-[1.5]" />
              ) : (
                <span className="size-4 shrink-0" />
              )}
            </button>
          ) : null}

          {filtered.length === 0 ? (
            <p className="px-2.5 py-3 text-[13px] text-muted-foreground">
              {t("noStylesMatch")}
            </p>
          ) : (
            filtered.map((style) => {
              const active = value === style.name;
              return (
                <button
                  key={style.name}
                  type="button"
                  onClick={() => pick(style.name)}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left transition-colors",
                    "hover:bg-muted/50",
                    active && "bg-muted/40",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-normal text-foreground">
                      {styleLabel(style.name)}
                    </span>
                    {style.description ? (
                      <span className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                        {style.description}
                      </span>
                    ) : null}
                  </span>
                  {active ? (
                    <Check className="mt-0.5 size-4 shrink-0 stroke-[1.5]" />
                  ) : (
                    <span className="mt-0.5 size-4 shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

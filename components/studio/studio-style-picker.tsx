"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import type { AiStyleInfo } from "@/actions/generate-canvas";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronsUpDownIcon as ChevronsUpDown } from "@/components/icons/chevrons-up-down";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { sidebarSelectTrigger } from "@/components/studio/ui/sidebar-ui";
import { Button } from "@/components/ui/button";
import { controlField, controlH } from "@/components/ui/control";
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
      : (styles.find((item) => item.name === value) ?? null);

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

  const showAuto =
    !query.trim() ||
    t("styleAuto").toLowerCase().includes(query.trim().toLowerCase());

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
        sideOffset={6}
        className="w-[var(--radix-popover-trigger-width)] min-w-[22rem] rounded-2xl p-2.5 sm:w-[28rem]"
      >
        <label
          className={cn(
            controlH,
            "mb-2 flex items-center gap-2 rounded-md bg-muted/40 px-3",
          )}
        >
          <Search className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchStyles")}
            aria-label={t("searchStyles")}
            className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-muted-foreground"
            autoFocus
          />
        </label>

        <div className="max-h-80 overflow-y-auto">
          {!showAuto && filtered.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-[13px] text-muted-foreground">
              {t("noStylesMatch")}
            </p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {showAuto ? (
                <li>
                  <button
                    type="button"
                    onClick={() => pick(STYLE_AUTO)}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-muted/50",
                      value === STYLE_AUTO && "bg-muted/40",
                    )}
                  >
                    <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/50 text-muted-foreground">
                      <Sparkles className="size-3.5 stroke-[1.5]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-normal text-foreground">
                        {t("styleAuto")}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-[12px] text-muted-foreground">
                        {tStyles("styleAutoHint")}
                      </span>
                    </span>
                    {value === STYLE_AUTO ? (
                      <Check className="mt-1 size-4 shrink-0 stroke-[1.5]" />
                    ) : (
                      <span className="mt-1 size-4 shrink-0" />
                    )}
                  </button>
                </li>
              ) : null}

              {filtered.map((style) => {
                const active = value === style.name;
                return (
                  <li key={style.name}>
                    <button
                      type="button"
                      onClick={() => pick(style.name)}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-muted/50",
                        active && "bg-muted/40",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-normal text-foreground">
                          {styleLabel(style.name)}
                        </span>
                        {style.description ? (
                          <span className="mt-0.5 line-clamp-2 text-[12px] text-muted-foreground">
                            {style.description}
                          </span>
                        ) : null}
                      </span>
                      {active ? (
                        <Check className="mt-1 size-4 shrink-0 stroke-[1.5]" />
                      ) : (
                        <span className="mt-1 size-4 shrink-0" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

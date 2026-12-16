"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";

import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { PartyPopperIcon as PartyPopper } from "@/components/icons/party-popper";
import { ScrollTextIcon as ScrollText } from "@/components/icons/scroll-text";
import { ShoppingBagIcon as ShoppingBag } from "@/components/icons/shopping-bag";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { UserIcon as User } from "@/components/icons/user";
import { XIcon as X } from "@/components/icons/x";
import {
  STYLE_THEME_CATEGORIES,
  getStyleThemeCategory,
  localizeStyleText,
  pickRandomStyles,
  type StyleTheme,
  type StyleThemeCategoryId,
} from "@/lib/studio/styles";
import { cn } from "@/lib/utils";

export const PROMPT_CATEGORIES = [
  { id: "education" as const, Icon: GraduationCap },
  { id: "sales" as const, Icon: ShoppingBag },
  { id: "brand" as const, Icon: User },
  { id: "engage" as const, Icon: Sparkles },
  { id: "viral" as const, Icon: PartyPopper },
];

export type PromptCategoryId = StyleThemeCategoryId;

export function categoryIcon(id: StyleThemeCategoryId) {
  return (
    PROMPT_CATEGORIES.find((item) => item.id === id)?.Icon ?? GraduationCap
  );
}

export function StudioPromptStylesPanel({
  category,
  onCategoryChange,
  onPick,
  onClose,
}: {
  category: PromptCategoryId;
  onCategoryChange: (id: PromptCategoryId) => void;
  onPick: (theme: StyleTheme) => void;
  onClose: () => void;
}) {
  const locale = useLocale();
  const tPrompt = useTranslations("studio.prompt");
  const tc = useTranslations("common");
  const suggestions = useMemo(
    () => pickRandomStyles(getStyleThemeCategory(category).themes, 6, 7),
    [category],
  );

  return (
    <div className="w-full rounded-3xl border border-border/50 bg-background p-3 shadow-sm dark:bg-card">
      <div className="mb-2 flex items-center gap-1 ">
        <div className="flex min-w-0 flex-1 items-center gap-0.5">
          {PROMPT_CATEGORIES.map(({ id, Icon }) => {
            const selected = id === category;
            const meta = STYLE_THEME_CATEGORIES.find((item) => item.id === id)!;
            return (
              <button
                key={id}
                type="button"
                aria-label={localizeStyleText(meta.label, locale)}
                aria-pressed={selected}
                onClick={() => onCategoryChange(id)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full transition-colors",
                  selected
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Icon className="size-4 stroke-[1.5]" />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label={tPrompt("closeStyles")}
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
        >
          <X className="size-4 stroke-[1.5]" />
          <span className="sr-only">{tc("close")}</span>
        </button>
      </div>

      <div className="flex flex-col">
        {suggestions.map((item) => {
          const text = localizeStyleText(item.text, locale);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPick(item)}
              className="flex w-full items-center gap-2 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-muted/40"
            >
              <span className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground">
                {text}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-background px-2.5 py-1 text-[12px] font-normal text-foreground">
                <ScrollText className="size-3.5 stroke-[1.5] text-muted-foreground" />
                {item.style}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { PartyPopperIcon as PartyPopper } from "@/components/icons/party-popper";
import { ShoppingBagIcon as ShoppingBag } from "@/components/icons/shopping-bag";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { UserIcon as User } from "@/components/icons/user";
import { XIcon as X } from "@/components/icons/x";

import { displayStyleLabel } from "@/lib/studio/ai-style-label";
import {
  STYLE_THEME_CATEGORIES,
  STYLE_THEME_CATEGORY_IDS,
  getStyleThemeCategory,
  localizeStyleText,
  pickRandomStyles,
  type StyleIcon,
  type StyleTheme,
  type StyleThemeCategoryId,
} from "@/lib/studio/styles";
import { StyleGlyph } from "@/components/studio/style-glyph";
import { cn } from "@/lib/utils";

export { styleIcon, styleIconTone } from "@/lib/studio/styles";
export type { StyleIcon };

// ─────────────────────────────────────────────────────────────
// Categories
// ─────────────────────────────────────────────────────────────

export type PromptCategoryId = StyleThemeCategoryId;

const CATEGORY_ICONS: Record<PromptCategoryId, StyleIcon> = {
  education: GraduationCap,
  sales: ShoppingBag,
  brand: User,
  engage: Sparkles,
  viral: PartyPopper,
};

const CATEGORY_META = new Map(
  STYLE_THEME_CATEGORIES.map((category) => [category.id, category] as const),
);

export const PROMPT_CATEGORIES = STYLE_THEME_CATEGORY_IDS.map((id) => ({
  id,
  Icon: CATEGORY_ICONS[id],
}));

export function categoryIcon(id: PromptCategoryId): StyleIcon {
  return CATEGORY_ICONS[id];
}

// ─────────────────────────────────────────────────────────────
// Panel
// ─────────────────────────────────────────────────────────────

const SUGGESTION_TOTAL = 3;

export function StudioPromptStylesPanel({
  category,
  seedThemeId = null,
  onCategoryChange,
  onPick,
  onClose,
}: {
  category: PromptCategoryId;
  /** Theme opened from a style chip — pinned at the top of suggestions. */
  seedThemeId?: string | null;
  onCategoryChange: (id: PromptCategoryId) => void;
  onPick: (theme: StyleTheme) => void;
  onClose: () => void;
}) {
  const locale = useLocale();
  const tPrompt = useTranslations("studio.prompt");
  const tGen = useTranslations("infinity.generate");
  const tc = useTranslations("common");

  const localizeMoodStyle = useCallback(
    (styleName: string) =>
      displayStyleLabel(styleName, {
        translate: (key) => (tGen.has(key) ? tGen(key) : undefined),
      }),
    [tGen],
  );

  const [suggestionIds, setSuggestionIds] = useState<string[] | null>(null);

  useEffect(() => {
    const { themes } = getStyleThemeCategory(category);
    const seed = seedThemeId
      ? themes.find((theme) => theme.id === seedThemeId)
      : undefined;
    const restPool = seed
      ? themes.filter((theme) => theme.id !== seed.id)
      : themes;
    const restCount = seed ? SUGGESTION_TOTAL - 1 : SUGGESTION_TOTAL;
    const rest = pickRandomStyles(restPool, restCount, restCount);
    setSuggestionIds((seed ? [seed, ...rest] : rest).map((theme) => theme.id));
  }, [category, seedThemeId]);

  const suggestions = useMemo(() => {
    const { themes } = getStyleThemeCategory(category);
    const seed = seedThemeId
      ? themes.find((theme) => theme.id === seedThemeId)
      : undefined;
    const restPool = seed
      ? themes.filter((theme) => theme.id !== seed.id)
      : themes;
    const restCount = seed ? SUGGESTION_TOTAL - 1 : SUGGESTION_TOTAL;
    if (!suggestionIds) {
      const rest = restPool.slice(0, restCount);
      return seed ? [seed, ...rest] : rest;
    }
    const picked = suggestionIds
      .map((id) => themes.find((theme) => theme.id === id))
      .filter((theme): theme is StyleTheme => Boolean(theme));
    return picked.length > 0 ? picked : restPool.slice(0, restCount);
  }, [category, seedThemeId, suggestionIds]);

  return (
    <div className="w-full rounded-3xl border border-border/50 bg-background p-2 shadow-sm dark:bg-card">
      <div className="mb-2 flex items-center gap-1">
        <div className="flex min-w-0 flex-1 items-center gap-0.5">
          {PROMPT_CATEGORIES.map(({ id, Icon }) => {
            const selected = id === category;
            const label = CATEGORY_META.get(id)?.label;

            return (
              <button
                key={id}
                type="button"
                aria-label={label ? localizeStyleText(label, locale) : id}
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
              className="flex w-full items-start gap-3 rounded-2xl px-2.5 py-3 text-left transition-colors hover:bg-muted/40"
            >
              <span className="min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground line-clamp-3">
                {text}
              </span>
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-background px-2.5 py-1 text-[12px] font-normal text-foreground">
                <StyleGlyph
                  name={item.style}
                  className="size-3.5 stroke-[1.5]"
                />
                {localizeMoodStyle(item.style)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export {
  StudioPromptStylesDropdown,
  StudioPromptSkillsMenu,
} from "@/components/studio/studio-prompt-styles-dropdown";
import { type ComponentType } from "react";

import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { CircleDotIcon as CircleDot } from "@/components/icons/circle-dot";
import { FeatherIcon as Feather } from "@/components/icons/feather";
import { FlameIcon as Flame } from "@/components/icons/flame";
import { FocusIcon as Focus } from "@/components/icons/focus";
import { GemIcon as Gem } from "@/components/icons/gem";
import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { NewspaperIcon as Newspaper } from "@/components/icons/newspaper";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { ScrollTextIcon as ScrollText } from "@/components/icons/scroll-text";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { SunIcon as Sun } from "@/components/icons/sun";
import { ZapIcon as Zap } from "@/components/icons/zap";
import { type IconProps } from "@/components/icons/icon-base";
import { normalizeStyleKey } from "@/lib/studio/ai-style-label";

// ─────────────────────────────────────────────────────────────
// Locale / themes
// ─────────────────────────────────────────────────────────────

export type StyleLocale = "en" | "ru" | "be";
export type LocalizedText = Record<StyleLocale, string>;

export const STYLE_THEME_CATEGORY_IDS = [
  "education",
  "sales",
  "brand",
  "engage",
  "viral",
] as const;

export type StyleThemeCategoryId = (typeof STYLE_THEME_CATEGORY_IDS)[number];

// ─────────────────────────────────────────────────────────────
// 14 style keys
// ─────────────────────────────────────────────────────────────

/** 14 доступных стилей (без префикса `s_`). */
export const STYLE_KEYS = [
  "aesthetic",
  "base",
  "cheatsheet",
  "checklist",
  "faq",
  "finish_phrase",
  "flash_sale",
  "hidden_features",
  "hot_take",
  "industry_secrets",
  "lifehacks",
  "mini_lessons",
  "objection",
  "vibe",
] as const;

export type StyleKey = (typeof STYLE_KEYS)[number];

/** Имя стиля карусели. Нормализация (`s_` → без префикса) выполняется в `normalizeStyleKey`. */
export type CarouselStyleName = StyleKey;

export type StyleTheme = {
  id: string;
  text: LocalizedText;
  style: CarouselStyleName;
};

export type StyleThemeCategory = {
  id: StyleThemeCategoryId;
  label: LocalizedText;
  themes: StyleTheme[];
};

// ─────────────────────────────────────────────────────────────
// Visuals
// ─────────────────────────────────────────────────────────────

export type StyleIcon = ComponentType<IconProps>;

export type StyleVisual = {
  Icon: StyleIcon;
  tone: string;
};

const STYLE_VISUALS: Record<StyleKey, StyleVisual> = {
  aesthetic: { Icon: Palette, tone: "text-fuchsia-500 dark:text-fuchsia-400" },
  base: { Icon: Layers, tone: "text-slate-500 dark:text-slate-400" },
  cheatsheet: { Icon: ScrollText, tone: "text-indigo-500 dark:text-indigo-400" },
  checklist: { Icon: CircleDot, tone: "text-sky-500 dark:text-sky-400" },
  faq: { Icon: BookOpen, tone: "text-blue-500 dark:text-blue-400" },
  finish_phrase: { Icon: Feather, tone: "text-pink-500 dark:text-pink-400" },
  flash_sale: { Icon: Zap, tone: "text-amber-500 dark:text-amber-400" },
  hidden_features: { Icon: Gem, tone: "text-violet-500 dark:text-violet-400" },
  hot_take: { Icon: Flame, tone: "text-orange-500 dark:text-orange-400" },
  industry_secrets: { Icon: Newspaper, tone: "text-teal-500 dark:text-teal-400" },
  lifehacks: { Icon: Sparkles, tone: "text-emerald-500 dark:text-emerald-400" },
  mini_lessons: { Icon: GraduationCap, tone: "text-cyan-500 dark:text-cyan-400" },
  objection: { Icon: Focus, tone: "text-rose-500 dark:text-rose-400" },
  vibe: { Icon: Sun, tone: "text-yellow-500 dark:text-yellow-400" },
};

const STYLE_VISUAL_FALLBACK: StyleVisual = {
  Icon: Palette,
  tone: "text-muted-foreground",
};

const STYLE_KEY_SET: ReadonlySet<string> = new Set(STYLE_KEYS);

/** `s_finish_phrase` / `finish-phrase` / `FinishPhrase` → `finish_phrase`; неизвестное → `null`. */
function canonicalKey(styleName: string): StyleKey | null {
  const key = normalizeStyleKey(styleName)
    .replace(/^s[_-]/, "")
    .replace(/-/g, "_");
  console.log(key);
  return STYLE_KEY_SET.has(key) ? (key as StyleKey) : null;
}

export function styleVisual(styleName: string): StyleVisual {
  const key = canonicalKey(styleName);
  return key ? STYLE_VISUALS[key] : STYLE_VISUAL_FALLBACK;
}

export function styleIcon(styleName: string): StyleIcon {
  return styleVisual(styleName).Icon;
}

export function styleIconTone(styleName: string): string {
  return styleVisual(styleName).tone;
}

/** Алиас для чипов: `kind` — тот же ключ стиля (`s_vibe`, `vibe`, …). */
export function iconForKind(kind: string | null | undefined): StyleIcon {
  return styleIcon(kind ?? "");
}
import { EDUCATION_THEME_CATEGORY } from "@/lib/studio/styles-theme-education";
import { SALES_THEME_CATEGORY } from "@/lib/studio/styles-theme-sales";
import { BRAND_THEME_CATEGORY } from "@/lib/studio/styles-theme-brand";
import { ENGAGE_THEME_CATEGORY } from "@/lib/studio/styles-theme-engage";
import { VIRAL_THEME_CATEGORY } from "@/lib/studio/styles-theme-viral";

export const STYLE_THEME_CATEGORIES: StyleThemeCategory[] = [
  EDUCATION_THEME_CATEGORY,
  SALES_THEME_CATEGORY,
  BRAND_THEME_CATEGORY,
  ENGAGE_THEME_CATEGORY,
  VIRAL_THEME_CATEGORY,
];

export function localizeStyleText(
  text: LocalizedText,
  locale: string,
): string {
  if (locale === "en" || locale === "be") return text[locale];
  return text.ru;
}

export function getStyleThemeCategory(
  id: StyleThemeCategoryId,
): StyleThemeCategory {
  const found = STYLE_THEME_CATEGORIES.find((item) => item.id === id);
  if (!found) return STYLE_THEME_CATEGORIES[0]!;
  return found;
}

export function allStyleThemes(): StyleTheme[] {
  return STYLE_THEME_CATEGORIES.flatMap((category) => category.themes);
}

export function categoryIdForTheme(themeId: string): StyleThemeCategoryId {
  for (const category of STYLE_THEME_CATEGORIES) {
    if (category.themes.some((theme) => theme.id === themeId)) {
      return category.id;
    }
  }
  return "education";
}

/** Shuffle and take 6 or 7 items (clamped to list length). */
export function pickRandomStyles<T>(items: readonly T[], min = 6, max = 7): T[] {
  if (items.length === 0) return [];
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = a;
  }
  const lo = Math.min(min, copy.length);
  const hi = Math.min(max, copy.length);
  const count = lo + Math.floor(Math.random() * (hi - lo + 1));
  return copy.slice(0, count);
}


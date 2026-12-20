import { type ComponentType } from "react";

import { BadgePercentIcon as BadgePercent } from "@/components/icons/badge-percent";
import { EyeOffIcon as EyeOff } from "@/components/icons/eye-off";
import { FlameIcon as Flame } from "@/components/icons/flame";
import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { MonitorIcon as Monitor } from "@/components/icons/monitor";
import { PackageIcon as Package } from "@/components/icons/package";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { LightbulbIcon as Lightbulb } from "@/components/icons/lightbulb";
import { ListChecksIcon as ListChecks } from "@/components/icons/list-checks";
import { MessageCircleQuestionIcon as MessageCircleQuestion } from "@/components/icons/message-circle-question";
import { NotebookTextIcon as NotebookText } from "@/components/icons/notebook-text";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { QuoteIcon as Quote } from "@/components/icons/quote";
import { ScaleIcon as Scale } from "@/components/icons/scale";
import { ScanSearchIcon as ScanSearch } from "@/components/icons/scan-search";
import { SunIcon as Sun } from "@/components/icons/sun";
import { type IconProps } from "@/components/icons/icon-base";
import { normalizeStyleKey } from "@/lib/studio/ai-style-label";
import { isStyleKey, type StyleKey } from "@/lib/studio/style-keys";
import { EDUCATION_THEME_CATEGORY } from "@/lib/studio/styles-theme-education";
import { SALES_THEME_CATEGORY } from "@/lib/studio/styles-theme-sales";
import { BRAND_THEME_CATEGORY } from "@/lib/studio/styles-theme-brand";
import { ENGAGE_THEME_CATEGORY } from "@/lib/studio/styles-theme-engage";
import { VIRAL_THEME_CATEGORY } from "@/lib/studio/styles-theme-viral";

// ─────────────────────────────────────────────────────────────
// Locale / themes
// ─────────────────────────────────────────────────────────────

export type {
  LocalizedText,
  StyleLocale,
  StyleTheme,
  StyleThemeCategory,
  StyleThemeCategoryId,
} from "@/lib/studio/styles-types";
export { STYLE_THEME_CATEGORY_IDS } from "@/lib/studio/styles-types";
import type {
  LocalizedText,
  StyleTheme,
  StyleThemeCategory,
  StyleThemeCategoryId,
} from "@/lib/studio/styles-types";

export { STYLE_KEYS, type StyleKey } from "@/lib/studio/style-keys";

/** Имя стиля карусели. Нормализация (`s_` → без префикса) выполняется в `normalizeStyleKey`. */
export type CarouselStyleName = StyleKey;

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
  cheatsheet: { Icon: NotebookText, tone: "text-indigo-500 dark:text-indigo-400" },
  checklist: { Icon: ListChecks, tone: "text-sky-500 dark:text-sky-400" },
  dev_tools: { Icon: Monitor, tone: "text-lime-600 dark:text-lime-400" },
  faq: { Icon: MessageCircleQuestion, tone: "text-blue-500 dark:text-blue-400" },
  finish_phrase: { Icon: Quote, tone: "text-pink-500 dark:text-pink-400" },
  flash_sale: { Icon: BadgePercent, tone: "text-amber-500 dark:text-amber-400" },
  hidden_features: { Icon: EyeOff, tone: "text-violet-500 dark:text-violet-400" },
  hot_take: { Icon: Flame, tone: "text-orange-500 dark:text-orange-400" },
  industry_secrets: { Icon: ScanSearch, tone: "text-teal-500 dark:text-teal-400" },
  lifehacks: { Icon: Lightbulb, tone: "text-emerald-500 dark:text-emerald-400" },
  mini_lessons: { Icon: GraduationCap, tone: "text-cyan-500 dark:text-cyan-400" },
  mood: { Icon: Images, tone: "text-stone-500 dark:text-stone-400" },
  objection: { Icon: Scale, tone: "text-rose-500 dark:text-rose-400" },
  resources: { Icon: Package, tone: "text-orange-600 dark:text-orange-400" },
  screenshots: { Icon: Smartphone, tone: "text-blue-600 dark:text-blue-400" },
  vibe: { Icon: Sun, tone: "text-yellow-500 dark:text-yellow-400" },
};

const STYLE_VISUAL_FALLBACK: StyleVisual = {
  Icon: Palette,
  tone: "text-muted-foreground",
};

/** `s_finish_phrase` / `finish-phrase` / `FinishPhrase` → `finish_phrase`; неизвестное → `null`. */
function canonicalKey(styleName: string): StyleKey | null {
  const key = normalizeStyleKey(styleName)
    .replace(/^s[_-]/, "")
    .replace(/-/g, "_");
  return isStyleKey(key) ? key : null;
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


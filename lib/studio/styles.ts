/** Studio carousel visual styles + theme suggestions for the home prompt. */

export { CAROUSEL_STYLES, type CarouselStyleName } from "@/lib/studio/styles-names";
export {
  STYLE_THEME_CATEGORY_IDS,
  type StyleLocale,
  type LocalizedText,
  type StyleThemeCategoryId,
  type StyleTheme,
  type StyleThemeCategory,
} from "@/lib/studio/styles-types";
import type { StyleTheme, StyleThemeCategory, StyleThemeCategoryId, LocalizedText } from "@/lib/studio/styles-types";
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


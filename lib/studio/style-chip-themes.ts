import { normalizeStyleKey } from "@/lib/studio/ai-style-label";
import { STYLE_CHIP_THEME_CATALOG } from "@/lib/studio/style-chip-theme-catalog";
import { isStyleKey, type StyleKey } from "@/lib/studio/style-keys";
import type { LocalizedText, StyleLocale } from "@/lib/studio/styles";

export type StyleChipTheme = {
  id: string;
  title: LocalizedText;
  prompt: LocalizedText;
};

function catalogKeyOf(styleName: string | null | undefined): StyleKey {
  const key = normalizeStyleKey(styleName ?? "base") || "base";
  return isStyleKey(key) ? key : "base";
}

export function themesForStyleChip(
  styleName: string | null | undefined,
): StyleChipTheme[] {
  const key = catalogKeyOf(styleName);
  return STYLE_CHIP_THEME_CATALOG[key].map((theme) => ({
    id: `${key}_${theme.key}`,
    title: theme.title,
    prompt: theme.prompt,
  }));
}

export function localizeChipTheme(
  theme: StyleChipTheme,
  locale: string,
  field: "title" | "prompt" = "title",
): string {
  const lang: StyleLocale =
    locale === "en" || locale === "be" ? locale : "ru";
  return theme[field][lang];
}

export function pickRandomChipTheme(
  styleName: string | null | undefined,
): StyleChipTheme | null {
  if (!styleName?.trim()) return null;
  const key = normalizeStyleKey(styleName);
  if (!isStyleKey(key)) return null;
  const themes = themesForStyleChip(styleName);
  if (themes.length === 0) return null;
  return themes[Math.floor(Math.random() * themes.length)] ?? null;
}

export function placeholderTitlesForStyle(
  styleName: string | null | undefined,
  locale: string,
): string[] {
  return themesForStyleChip(styleName).map((theme) =>
    localizeChipTheme(theme, locale, "prompt"),
  );
}

export function topicHasChipTheme(
  topic: string,
  styleName: string | null | undefined,
  locale: string,
): boolean {
  const hay = topic.trim();
  if (!hay) return false;
  return themesForStyleChip(styleName).some((theme) =>
    hay.includes(localizeChipTheme(theme, locale, "prompt")),
  );
}

export function shufflePlaceholderTitles(titles: string[]): string[] {
  const next = [...titles];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = next[i]!;
    next[i] = next[j]!;
    next[j] = current;
  }
  return next;
}

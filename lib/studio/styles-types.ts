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

export type StyleTheme = {
  id: string;
  text: LocalizedText;
  style: string;
};

export type StyleThemeCategory = {
  id: StyleThemeCategoryId;
  label: LocalizedText;
  themes: StyleTheme[];
};

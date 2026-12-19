import { CookieName } from "@/lib/keys";

export const locales = ["en", "ru", "be"] as const;

export type AppLocale = (typeof locales)[number];

/** Product default — matches current root `<html lang>` and .by audience. */
export const defaultLocale: AppLocale = "ru";

export const localeCookieName = CookieName.locale;

export const localeLabels: Record<AppLocale, string> = {
  en: "English",
  ru: "Русский",
  be: "Беларуская",
};

/** BCP 47 tags for `<html lang>` / Open Graph. */
export const htmlLang: Record<AppLocale, string> = {
  en: "en",
  ru: "ru",
  be: "be",
};

export const ogLocale: Record<AppLocale, string> = {
  en: "en_US",
  ru: "ru_BY",
  be: "be_BY",
};

export function isAppLocale(value: unknown): value is AppLocale {
  return value === "en" || value === "ru" || value === "be";
}

/**
 * Map Accept-Language / browser tags onto our three locales.
 * Product default is Russian — only honor an explicit preferred language
 * when the tag clearly matches; otherwise stay on `defaultLocale`.
 */
export function negotiateLocale(acceptLanguage: string | null): AppLocale {
  void acceptLanguage;
  // First visit / no cookie: always Russian. Profile settings still set NEXT_LOCALE.
  return defaultLocale;
}

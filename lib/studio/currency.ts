/**
 * Display currency preference (UI only). No catalog prices while the product is free.
 */

import { getCookie, setCookie } from "@/lib/cookies";

export const DISPLAY_CURRENCIES = ["BYN", "USD", "EUR"] as const;
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number];

const COOKIE_KEY = "deckva.displayCurrency";
const LEGACY_LS_KEY = "deckva:display-currency";

export const CURRENCY_LABELS: Record<DisplayCurrency, string> = {
  BYN: "BYN",
  USD: "USD",
  EUR: "EUR",
};

export function isDisplayCurrency(value: string): value is DisplayCurrency {
  return (DISPLAY_CURRENCIES as readonly string[]).includes(value);
}

export function readDisplayCurrency(): DisplayCurrency {
  if (typeof window === "undefined") return "BYN";
  try {
    const fromCookie = getCookie(COOKIE_KEY);
    if (fromCookie && isDisplayCurrency(fromCookie)) return fromCookie;

    const raw = localStorage.getItem(LEGACY_LS_KEY);
    if (raw && isDisplayCurrency(raw)) {
      setCookie(COOKIE_KEY, raw);
      localStorage.removeItem(LEGACY_LS_KEY);
      return raw;
    }
  } catch {
    // ignore
  }
  return "BYN";
}

export function writeDisplayCurrency(currency: DisplayCurrency): void {
  if (typeof window === "undefined") return;
  try {
    setCookie(COOKIE_KEY, currency);
    localStorage.removeItem(LEGACY_LS_KEY);
    window.dispatchEvent(
      new CustomEvent("deckva:currency-changed", { detail: { currency } }),
    );
  } catch {
    // ignore
  }
}

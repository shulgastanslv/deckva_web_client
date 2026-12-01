import { getCookie, setCookie } from "@/lib/cookies";

export type NotifyPrefs = {
  product: boolean;
  community: boolean;
  email: boolean;
};

const COOKIE_KEY = "deckva.notifyPrefs";
const LEGACY_LS_KEY = "swibp.notifyPrefs";

export const DEFAULT_NOTIFY_PREFS: NotifyPrefs = {
  product: true,
  community: true,
  email: false,
};

export function readNotifyPrefs(): NotifyPrefs {
  if (typeof window === "undefined") return DEFAULT_NOTIFY_PREFS;
  try {
    const fromCookie = getCookie(COOKIE_KEY);
    if (fromCookie) {
      const parsed = JSON.parse(fromCookie) as Partial<NotifyPrefs>;
      return {
        product: parsed.product !== false,
        community: parsed.community !== false,
        email: parsed.email === true,
      };
    }

    const raw = window.localStorage.getItem(LEGACY_LS_KEY);
    if (!raw) return DEFAULT_NOTIFY_PREFS;
    const parsed = JSON.parse(raw) as Partial<NotifyPrefs>;
    const prefs: NotifyPrefs = {
      product: parsed.product !== false,
      community: parsed.community !== false,
      email: parsed.email === true,
    };
    writeNotifyPrefs(prefs);
    window.localStorage.removeItem(LEGACY_LS_KEY);
    return prefs;
  } catch {
    return DEFAULT_NOTIFY_PREFS;
  }
}

export function writeNotifyPrefs(prefs: NotifyPrefs): void {
  if (typeof window === "undefined") return;
  setCookie(COOKIE_KEY, JSON.stringify(prefs));
  try {
    window.localStorage.removeItem(LEGACY_LS_KEY);
  } catch {
    // ignore
  }
}

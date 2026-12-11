export const PUBLIC_SUGGEST_HIDDEN_KEY = "deckva.publicSuggest.hidden";

/** True when the user chose “don’t show again” for the make-public tip. */
export function isPublicSuggestHidden(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PUBLIC_SUGGEST_HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function setPublicSuggestHidden(hidden: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (hidden) {
      window.localStorage.setItem(PUBLIC_SUGGEST_HIDDEN_KEY, "1");
    } else {
      window.localStorage.removeItem(PUBLIC_SUGGEST_HIDDEN_KEY);
    }
    window.dispatchEvent(
      new CustomEvent("studio:public-suggest-prefs", { detail: { hidden } }),
    );
  } catch {
    // ignore quota / private mode
  }
}

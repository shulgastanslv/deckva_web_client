import { toCatalogAiStyleId } from "@/lib/studio/style-keys";

const ACRONYMS = new Set([
  "ai",
  "cta",
  "faq",
  "qa",
  "roi",
  "ui",
  "ux",
]);

/** `s_absurd_qa` / `p_pitch` → `absurd_qa` / `pitch` */
export function normalizeStyleKey(name: string): string {
  return name
    .replace(/^[spcg]_/i, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Canonical deckva_ai style id for `style_name`.
 * `faq` / `FAQ` / `s_faq` → `s_faq`; `p_pitch` stays `p_pitch`.
 * Unknown mood labels (e.g. Minimal) → null so the server auto-picks.
 */
export function toAiStyleName(name: string | null | undefined): string | null {
  if (name == null) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;
  return toCatalogAiStyleId(trimmed);
}

/** Human title case for unknown AI style slugs. */
export function titleCaseStyleLabel(name: string): string {
  const raw = name.replace(/^[spcg]_/i, "").replace(/_/g, " ").trim();
  if (!raw) return name;
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      // appReviews / appreviews → keep as single Title word unless spaced
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/** Prefer i18n, then server `label`, then title-case of `name`. */
export function displayStyleLabel(
  name: string,
  options?: {
    label?: string | null;
    translate?: (key: string) => string | undefined;
  },
): string {
  const key = normalizeStyleKey(name);
  const translated = options?.translate?.(`styleLabels.${key}`)?.trim();
  if (translated) return translated;
  const fromServer = options?.label?.trim();
  if (fromServer) return fromServer;
  return titleCaseStyleLabel(name);
}

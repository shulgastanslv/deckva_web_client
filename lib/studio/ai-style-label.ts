import { isKnownAiStyleId } from "@/lib/studio/ai-style-ids";

const ACRONYMS = new Set([
  "ai",
  "cta",
  "faq",
  "qa",
  "roi",
  "ui",
  "ux",
]);

/** `s_absurd_qa` → `absurd_qa` */
export function normalizeStyleKey(name: string): string {
  return name
    .replace(/^s_/i, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Canonical deckva_ai style id for `style_name`.
 * `quiz` / `Quiz` / `s_quiz` → `s_quiz`.
 * Unknown mood labels (e.g. Minimal) → null so the server auto-picks.
 */
export function toAiStyleName(name: string | null | undefined): string | null {
  if (name == null) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (isKnownAiStyleId(trimmed)) return trimmed;
  const key = normalizeStyleKey(trimmed);
  if (!key) return null;
  const canonical = `s_${key}`;
  if (isKnownAiStyleId(canonical)) return canonical;
  return null;
}

/** Human title case for unknown AI style slugs. */
export function titleCaseStyleLabel(name: string): string {
  const raw = name.replace(/^s_/i, "").replace(/_/g, " ").trim();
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

/** Prefer server `label`, then i18n, then title-case of `name`. */
export function displayStyleLabel(
  name: string,
  options?: {
    label?: string | null;
    translate?: (key: string) => string | undefined;
  },
): string {
  const fromServer = options?.label?.trim();
  if (fromServer) return fromServer;
  const key = normalizeStyleKey(name);
  const translated = options?.translate?.(`styleLabels.${key}`)?.trim();
  if (translated) return translated;
  return titleCaseStyleLabel(name);
}

/**
 * Единственный список карусельных стилей.
 * Новый стиль: добавь ключ сюда, визуал в `STYLE_VISUALS`, подписи в `styleLabels` / `styleHints`.
 */
export const STYLE_KEYS = [
  "aesthetic",
  "base",
  "cheatsheet",
  "checklist",
  "dev_tools",
  "faq",
  "finish_phrase",
  "flash_sale",
  "hidden_features",
  "hot_take",
  "industry_secrets",
  "lifehacks",
  "mini_lessons",
  "mood",
  "objection",
  "resources",
  "screenshots",
  "vibe",
] as const;

export type StyleKey = (typeof STYLE_KEYS)[number];

export type AiStyleId = `s_${StyleKey}`;

export const AI_STYLE_IDS: readonly AiStyleId[] = STYLE_KEYS.map(
  (key) => `s_${key}` as AiStyleId,
);

const STYLE_KEY_SET: ReadonlySet<string> = new Set(STYLE_KEYS);
const AI_STYLE_ID_SET: ReadonlySet<string> = new Set(AI_STYLE_IDS);

export function isStyleKey(value: string): value is StyleKey {
  return STYLE_KEY_SET.has(value);
}

export function isKnownAiStyleId(name: string | null | undefined): boolean {
  if (!name) return false;
  return AI_STYLE_ID_SET.has(name.trim());
}

/** `s_faq` / `faq` / `FAQ` → `s_faq`; неизвестное → `null`. */
export function toCatalogAiStyleId(
  name: string | null | undefined,
): AiStyleId | null {
  if (!name) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (isKnownAiStyleId(trimmed)) return trimmed as AiStyleId;
  const key = trimmed
    .replace(/^s_/i, "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (!isStyleKey(key)) return null;
  return `s_${key}`;
}

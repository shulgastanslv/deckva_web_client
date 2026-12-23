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

/** Presentation and creative looks shipped by deckva_ai `/looks`. */
export const LOOK_STYLE_IDS = [
  "p_pitch",
  "p_keynote",
  "p_lecture",
  "p_report",
  "p_workshop",
  "p_case",
  "p_timeline",
  "p_compare",
  "p_quote",
  "p_product",
  "p_agenda",
  "p_team",
  "p_manifesto",
  "p_minimal",
  "p_stage",
  "c_offer",
  "c_ugc",
  "c_before_after",
  "c_bold",
  "c_hero",
  "c_proof",
  "c_countdown",
  "c_problem",
  "c_feed",
  "c_luxury",
  "c_sale",
  "c_install",
  "c_lead",
  "c_versus",
  "c_story",
] as const;

const STYLE_KEY_SET: ReadonlySet<string> = new Set(STYLE_KEYS);
const AI_STYLE_ID_SET: ReadonlySet<string> = new Set(AI_STYLE_IDS);
const LOOK_STYLE_ID_SET: ReadonlySet<string> = new Set(LOOK_STYLE_IDS);
const LIVE_STYLE_ID = /^(s|p|c|g)_[a-z0-9_]+$/i;

export function isStyleKey(value: string): value is StyleKey {
  return STYLE_KEY_SET.has(value);
}

export function isKnownAiStyleId(name: string | null | undefined): boolean {
  if (!name) return false;
  const trimmed = name.trim();
  return AI_STYLE_ID_SET.has(trimmed) || LOOK_STYLE_ID_SET.has(trimmed);
}

export function isLiveAiStyleId(name: string | null | undefined): boolean {
  if (!name) return false;
  return LIVE_STYLE_ID.test(name.trim());
}

/** `s_faq` / `faq` / `p_pitch` / `c_offer` → canonical id; неизвестное → `null`. */
export function toCatalogAiStyleId(
  name: string | null | undefined,
): string | null {
  if (!name) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (isLiveAiStyleId(trimmed)) return trimmed.toLowerCase();
  const key = trimmed
    .replace(/^s_/i, "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (isStyleKey(key)) return `s_${key}`;
  const look = LOOK_STYLE_IDS.find(
    (id) => id.slice(2) === key || id === `p_${key}` || id === `c_${key}`,
  );
  return look ?? null;
}

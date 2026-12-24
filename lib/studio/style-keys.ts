/** Legacy names in published works and generation history can omit the prefix. */
const STYLE_KEYS = new Set([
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
]);

const LOOK_STYLE_IDS = [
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

const LIVE_STYLE_ID = /^(s|p|c|g)_[a-z0-9_]+$/i;

/** `s_faq` / `faq` / `p_pitch` / `c_offer` → canonical id; неизвестное → `null`. */
export function toCatalogAiStyleId(
  name: string | null | undefined,
): string | null {
  const trimmed = name?.trim();
  if (!trimmed) return null;
  if (LIVE_STYLE_ID.test(trimmed)) return trimmed.toLowerCase();
  const key = trimmed
    .replace(/^s_/i, "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (STYLE_KEYS.has(key)) return `s_${key}`;
  return LOOK_STYLE_IDS.find((id) => id.slice(2) === key) ?? null;
}

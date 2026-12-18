/**
 * Snapshot of deckva_ai `app/styles/` folder names (`GET /styles`).
 * Used as offline fallback — prefer live `listAiStyles()` when reachable.
 */
export const AI_STYLE_IDS = [
  "s_aesthetic",
  "s_base",
  "s_burnout_care",
  "s_cheatsheet",
  "s_checklist",
  "s_client_case",
  "s_collection",
  "s_comment_roulette",
  "s_core_values",
  "s_delivery_faq",
  "s_design_vote",
  "s_diagnose",
  "s_easter_hunt",
  "s_energy_sources",
  "s_expectation_vs",
  "s_faq",
  "s_finish_phrase",
  "s_flash_sale",
  "s_free_invite",
  "s_glossary",
  "s_goal_roadmap",
  "s_gratitude",
  "s_hidden_features",
  "s_hidden_meanings",
  "s_hot_take",
  "s_industry_secrets",
  "s_infographic",
  "s_joke_horoscope",
  "s_launch_deck",
  "s_lifehacks",
  "s_mediapicks",
  "s_meme_pack",
  "s_method_compare",
  "s_mini_lessons",
  "s_mini_quest",
  "s_mistakes",
  "s_month_results",
  "s_moodboard_inspo",
  "s_morning_rituals",
  "s_myths",
  "s_newbie_mistakes",
  "s_news_reaction",
  "s_notes_digest",
  "s_objection",
  "s_opinion_battle",
  "s_optical_illusions",
  "s_over_underrated",
  "s_people_types",
  "s_personal_fail",
  "s_phone_wallpapers",
  "s_point_ab",
  "s_popular_faq",
  "s_price_breakdown",
  "s_product_inside",
  "s_product_origin",
  "s_product_vs",
  "s_quality_guarantee",
  "s_quit_list",
  "s_quiz",
  "s_quote_visual",
  "s_rare_facts",
  "s_rate_scale",
  "s_recent_insights",
  "s_relatable",
  "s_terms",
  "s_travel_notes",
  "s_trend_evolution",
  "s_trends_forecast",
  "s_true_false",
  "s_tutorial",
  "s_vibe",
  "s_wardrobe_desk",
] as const;

export type AiStyleId = (typeof AI_STYLE_IDS)[number];

const AI_STYLE_ID_SET = new Set<string>(AI_STYLE_IDS);

export function isKnownAiStyleId(name: string | null | undefined): boolean {
  if (!name) return false;
  return AI_STYLE_ID_SET.has(name.trim());
}

/** Offline catalog rows matching `AiStyleInfo`. */
export function fallbackAiStyles(): {
  name: string;
  label: string | null;
  description: string | null;
}[] {
  return AI_STYLE_IDS.map((name) => ({
    name,
    label: null,
    description: null,
  }));
}

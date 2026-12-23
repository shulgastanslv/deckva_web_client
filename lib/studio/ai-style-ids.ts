import type { AiStyleInfo } from "@/lib/ai/styles";
import {
  AI_STYLE_IDS,
  LOOK_STYLE_IDS,
  toCatalogAiStyleId,
} from "@/lib/studio/style-keys";

export { AI_STYLE_IDS, isKnownAiStyleId } from "@/lib/studio/style-keys";
export type { AiStyleId } from "@/lib/studio/style-keys";

const FALLBACK_IDS = [...AI_STYLE_IDS, ...LOOK_STYLE_IDS];

/** Catalog rows matching `AiStyleInfo`, optionally enriched by live `GET /styles`. */
export function resolveCatalogStyles(
  live?: readonly AiStyleInfo[] | null,
): AiStyleInfo[] {
  const byId = new Map<string, AiStyleInfo>();
  for (const style of live ?? []) {
    const id = toCatalogAiStyleId(style.name) ?? style.name.trim();
    if (!id || byId.has(id)) continue;
    byId.set(id, {
      name: id,
      label: style.label,
      description: style.description,
    });
  }
  if (byId.size > 0) {
    return [...byId.values()];
  }
  return FALLBACK_IDS.map((name) => ({
    name,
    label: null,
    description: null,
  }));
}

/** Offline catalog rows matching `AiStyleInfo`. */
export function fallbackAiStyles(): AiStyleInfo[] {
  return resolveCatalogStyles();
}

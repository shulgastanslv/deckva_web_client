import type { AiStyleInfo } from "@/lib/ai/styles";
import {
  AI_STYLE_IDS,
  toCatalogAiStyleId,
  type AiStyleId,
} from "@/lib/studio/style-keys";

export { AI_STYLE_IDS, isKnownAiStyleId } from "@/lib/studio/style-keys";
export type { AiStyleId };

/** Catalog rows matching `AiStyleInfo`, optionally enriched by live `GET /styles`. */
export function resolveCatalogStyles(
  live?: readonly AiStyleInfo[] | null,
): AiStyleInfo[] {
  const byId = new Map<AiStyleId, AiStyleInfo>();
  for (const style of live ?? []) {
    const id = toCatalogAiStyleId(style.name);
    if (!id || byId.has(id)) continue;
    byId.set(id, {
      name: id,
      label: style.label,
      description: style.description,
    });
  }
  return AI_STYLE_IDS.map(
    (name) =>
      byId.get(name) ?? {
        name,
        label: null,
        description: null,
      },
  );
}

/** Offline catalog rows matching `AiStyleInfo`. */
export function fallbackAiStyles(): AiStyleInfo[] {
  return resolveCatalogStyles();
}

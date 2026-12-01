import type { FabricCanvasJSON } from "@/lib/types";

type JsonObject = Record<string, unknown>;

/**
 * Effect overlays rebuild their fills on hydrate. Pattern fills (grain) serialize
 * as huge/fragile data URLs and have blown past the server-action body limit,
 * truncating JSON mid-string. Strip fills; keep swibpEffect + amount.
 */
function sanitizeObject(object: unknown): unknown {
  if (!object || typeof object !== "object") return object;
  const row = object as JsonObject;
  const children = Array.isArray(row.objects)
    ? (row.objects as unknown[]).map(sanitizeObject)
    : undefined;

  const effect = row.swibpEffect;
  const isEffect =
    effect === "grain" || effect === "vignette" || effect === "blur" || row.isEffectLayer;

  const next: JsonObject = children ? { ...row, objects: children } : { ...row };
  if (!isEffect) return next;

  // Meta-only blur marker stays tiny; grain/vignette rebuild fills on hydrate.
  if (effect === "grain" || effect === "vignette") {
    next.fill = "rgba(0,0,0,0)";
    delete next.stroke;
    delete next.strokeWidth;
  }
  if (effect === "blur") {
    next.fill = "transparent";
    next.opacity = 0;
    next.width = 1;
    next.height = 1;
  }
  return next;
}

export function sanitizeCanvasJSON<T extends FabricCanvasJSON | Record<string, unknown>>(
  state: T,
): T {
  if (!state || typeof state !== "object") return state;
  const objects = Array.isArray(state.objects)
    ? state.objects.map(sanitizeObject)
    : state.objects;
  return { ...state, objects };
}

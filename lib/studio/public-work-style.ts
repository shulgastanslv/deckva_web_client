import { toCatalogAiStyleId } from "@/lib/studio/style-keys";

export const PUBLISH_TITLE_MAX = 160;
export const PUBLISH_DETAILS_MAX = 2000;

/** Public-work titles and slide captions are capped; a long generation topic must fit. */
export function clipPublishTitle(
  value: string | null | undefined,
  fallback = "carousel",
) {
  const next = (value ?? "").trim() || fallback;
  return next.slice(0, PUBLISH_TITLE_MAX);
}

export function clipPublishText(
  value: string | null | undefined,
  max = PUBLISH_DETAILS_MAX,
) {
  const next = (value ?? "").trim();
  if (!next) return null;
  return next.slice(0, max);
}

/** Catalog style saved on a public work. `auto` and unknown labels stay unresolved. */
export function publicWorkStyleId(
  style: string | null | undefined,
  details?: string | null,
): string | null {
  const direct = toCatalogAiStyleId(style);
  if (direct) return direct;
  if (!details) return null;
  for (const line of details.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.toLowerCase().startsWith("style=")) continue;
    const value = trimmed.slice(trimmed.indexOf("=") + 1).trim();
    if (!value || value.toLowerCase() === "auto") return null;
    return toCatalogAiStyleId(value);
  }
  return null;
}

export function publicWorkCarouselId(details?: string | null) {
  if (!details) return null;
  for (const line of details.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.toLowerCase().startsWith("carousel=")) continue;
    const value = trimmed.slice(trimmed.indexOf("=") + 1).trim();
    return value || null;
  }
  return null;
}

export function composePublishDetails(
  details: string | null | undefined,
  style: string | null | undefined,
  groupId: string | null | undefined,
) {
  const kept = (details ?? "")
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => {
      const key = line.trim().toLowerCase();
      return !key.startsWith("style=") && !key.startsWith("carousel=");
    })
    .join("\n")
    .trim();
  return [
    style?.trim() ? `style=${style.trim()}` : "",
    groupId?.trim() && !groupId.startsWith("local:")
      ? `carousel=${groupId.trim()}`
      : "",
    kept,
  ]
    .filter(Boolean)
    .join("\n");
}

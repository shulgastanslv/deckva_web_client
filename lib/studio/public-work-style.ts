import { toCatalogAiStyleId } from "@/lib/studio/style-keys";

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

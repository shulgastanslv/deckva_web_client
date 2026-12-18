import { fetchAiGet } from "@/lib/ai/client";
import { asRecord } from "@/lib/ai/json";

export type AiStyleInfo = {
  /** Canonical id for `style_name` (`s_faq`). */
  name: string;
  /** Human label for UI (`FAQ`). */
  label: string | null;
  description: string | null;
};

/** List visual styles from deckva_ai `GET /styles`. */
export async function listAiStylesUpstream(): Promise<AiStyleInfo[]> {
  const payload = await fetchAiGet("/styles", {
    timeoutMs: 15_000,
    label: "Styles",
  });
  const root = asRecord(payload);
  const styles = Array.isArray(root?.styles) ? root.styles : [];
  const items: AiStyleInfo[] = [];
  for (const entry of styles) {
    const row = asRecord(entry);
    if (!row || typeof row.name !== "string" || !row.name.trim()) continue;
    const name = row.name.trim();
    items.push({
      name,
      label:
        typeof row.label === "string" && row.label.trim()
          ? row.label.trim()
          : null,
      description:
        typeof row.description === "string" && row.description.trim()
          ? row.description.trim()
          : null,
    });
  }
  return items;
}

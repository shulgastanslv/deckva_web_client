import { fetchAiGet } from "@/lib/ai/client";

export type AiStyleInfo = {
  name: string;
  description: string | null;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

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
    items.push({
      name: row.name.trim(),
      description:
        typeof row.description === "string" && row.description.trim()
          ? row.description.trim()
          : null,
    });
  }
  return items;
}

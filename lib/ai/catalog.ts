import { fetchAiGet, fetchAiJson } from "@/lib/ai/client";
import { asRecord, asStringList } from "@/lib/ai/json";

export type AiTheorySource = {
  title: string;
  kind: string;
};

export type AiModelCatalog = {
  routes: Record<string, string>;
};

export type AiMockupItem = {
  id: string;
  file: string;
  src: string;
  thumb: string;
};

/** Call deckva_ai `GET /theory`. */
export async function listAiTheoryUpstream(): Promise<AiTheorySource[]> {
  const payload = await fetchAiGet("/theory", {
    timeoutMs: 15_000,
    label: "Theory",
  });
  const root = asRecord(payload) ?? {};
  const rows = Array.isArray(root.sources) ? root.sources : [];
  const items: AiTheorySource[] = [];
  for (const entry of rows) {
    const row = asRecord(entry);
    if (!row || typeof row.title !== "string" || !row.title.trim()) continue;
    items.push({
      title: row.title.trim(),
      kind: typeof row.kind === "string" ? row.kind : "shared",
    });
  }
  return items;
}

/** Call deckva_ai `GET /models`. */
export async function listAiModelsUpstream(): Promise<AiModelCatalog> {
  const payload = await fetchAiGet("/models", {
    timeoutMs: 15_000,
    label: "Models",
  });
  const root = asRecord(payload) ?? {};
  const routesRaw = asRecord(root.routes) ?? {};
  const routes: Record<string, string> = {};
  for (const [key, value] of Object.entries(routesRaw)) {
    if (typeof value === "string" && value.trim()) routes[key] = value.trim();
  }
  return { routes };
}

/** Call deckva_ai `GET /mockup-catalog`. */
export async function listAiMockupsUpstream(): Promise<AiMockupItem[]> {
  const payload = await fetchAiGet("/mockup-catalog", {
    timeoutMs: 15_000,
    label: "Mockups",
  });
  const root = asRecord(payload) ?? {};
  const rows = Array.isArray(root.mockups) ? root.mockups : [];
  const items: AiMockupItem[] = [];
  for (const entry of rows) {
    const row = asRecord(entry);
    if (!row || typeof row.id !== "string" || !row.id.trim()) continue;
    const file =
      typeof row.file === "string" && row.file.trim()
        ? row.file.trim()
        : `${row.id.trim()}.webp`;
    items.push({
      id: row.id.trim(),
      file,
      src:
        typeof row.src === "string" && row.src.trim()
          ? row.src.trim()
          : `/mockups/${file}`,
      thumb:
        typeof row.thumb === "string" && row.thumb.trim()
          ? row.thumb.trim()
          : `/mockups/${file}`,
    });
  }
  return items;
}

/** Call deckva_ai `GET /health`. */
export async function pingAiUpstream(): Promise<boolean> {
  const payload = await fetchAiGet("/health", {
    timeoutMs: 8_000,
    label: "AI health",
  });
  const root = asRecord(payload);
  return root?.status === "ok";
}

/** Call deckva_ai `POST /search`. */
export async function searchAiPhotosUpstream(input: {
  topic: string;
  count?: number;
  photoKind?: string | null;
  heading?: string | null;
  imagePrompt?: string | null;
}): Promise<string[]> {
  const topic = input.topic.trim();
  if (topic.length < 2) return [];
  const payload = await fetchAiJson(
    "/search",
    {
      topic,
      count: Math.min(30, Math.max(1, input.count ?? 1)),
      ...(input.photoKind?.trim() ? { photo_kind: input.photoKind.trim() } : {}),
      ...(input.heading?.trim() ? { heading: input.heading.trim() } : {}),
      ...(input.imagePrompt?.trim()
        ? { image_prompt: input.imagePrompt.trim() }
        : {}),
    },
    { timeoutMs: 60_000, label: "Photo search" },
  );
  const root = asRecord(payload) ?? {};
  return asStringList(root.images);
}

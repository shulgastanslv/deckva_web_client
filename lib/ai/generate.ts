"use server";
import { aiBaseUrl, fetchAiJson } from "@/lib/ai/client";
import { parseCoraCarouselPayload } from "@/lib/ai/parse-cora";
import { inferPromptLanguage, normalizeHandle } from "@/lib/ai/prompt";
import type {
  GenerateCarouselInput,
  GenerateCarouselResult,
} from "@/lib/ai/types";

export { aiBaseUrl };
export type { GenerateCarouselInput, GenerateCarouselResult };

const TIMEOUT_MS = 420_000;

/** Call CORA only — daily generation limit lives in `actions/ai.ts`. */
export async function generateCarouselUpstream(
  input: GenerateCarouselInput,
): Promise<Omit<GenerateCarouselResult, "entitlement">> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what the carousel should be about");
  }
  const userId = input.userId.trim();
  if (!userId) throw new Error("Sign in to generate");

  const aspectRatio = input.aspectRatio ?? "4:5";
  const slidesCount = Math.min(20, Math.max(1, input.slidesCount ?? 7));
  const language = input.language?.trim() || inferPromptLanguage(topic);
  const showHandle = input.showHandle !== false;
  const handle = showHandle ? normalizeHandle(input.handle) : "";

  const attachments =
    input.attachments
      ?.map((a) => ({
        name: a.name,
        kind: a.kind,
        ...(a.dataUrl ? { dataUrl: a.dataUrl } : {}),
        ...(a.text ? { text: a.text } : {}),
        ...(a.role ? { role: a.role } : {}),
      }))
      .filter((a) => a.kind === "image" ? Boolean(a.dataUrl) : Boolean(a.text)) ??
    [];

  const payload = await fetchAiJson(
    "/cora/run",
    {
      userId,
      topic,
      language,
      ratio: aspectRatio,
      slidesCount,
      handle,
      showHandle,
      cover: input.cover ?? "",
      mode: input.mode ?? "fast",
      ...(input.modelId ? { modelId: input.modelId } : {}),
      ...(input.seedText?.trim() ? { seedText: input.seedText.trim() } : {}),
      ...(input.skillId?.trim() ? { skillId: input.skillId.trim() } : {}),
      ...(input.brandKit ? { brandKit: input.brandKit } : {}),
      ...(attachments.length > 0 ? { attachments } : {}),
      save: false,
    },
    { timeoutMs: TIMEOUT_MS, label: "Carousel generation" },
  );

  return parseCoraCarouselPayload(payload, { topic, aspectRatio });
}

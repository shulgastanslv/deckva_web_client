"use server";

import { aiBaseUrl, fetchAiJson } from "@/lib/ai/client";
import { parseGenerateResponse } from "@/lib/ai/parse-generate";
import { normalizeHandle } from "@/lib/ai/prompt";
import type {
  GenerateCarouselInput,
  GenerateCarouselResult,
} from "@/lib/ai/types";

export { aiBaseUrl };
export type { GenerateCarouselInput, GenerateCarouselResult };

const TIMEOUT_MS = 420_000;

/** Call deckva_ai `POST /generate` — daily limit lives in `actions/ai.ts`. */
export async function generateCarouselUpstream(
  input: GenerateCarouselInput,
): Promise<Omit<GenerateCarouselResult, "entitlement">> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what the carousel should be about");
  }
  const userId = input.userId.trim();
  if (!userId) throw new Error("Sign in to generate");

  const slidesCount = Math.min(20, Math.max(1, input.slidesCount ?? 6));
  const language = input.language?.trim() || "ru";
  const brand =
    input.brand?.trim() ||
    (input.handle ? normalizeHandle(input.handle) : null) ||
    null;

  const payload = await fetchAiJson(
    "/generate",
    {
      topic,
      language,
      slides_count: slidesCount,
      ...(input.styleName?.trim()
        ? { style_name: input.styleName.trim() }
        : {}),
      ...(brand ? { brand } : {}),
    },
    { timeoutMs: TIMEOUT_MS, label: "Carousel generation" },
  );

  return parseGenerateResponse(payload, topic);
}

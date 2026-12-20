import { fetchAiJson } from "@/lib/ai/client";
import { parseGenerateResponse } from "@/lib/ai/parse-generate";
import type {
  GenerateCarouselInput,
  GenerateCarouselResult,
} from "@/lib/ai/types";
import { toAiStyleName } from "@/lib/studio/ai-style-label";

const TIMEOUT_MS = 420_000;

/** Call deckva_ai `POST /generate`. */
export async function generateCarouselUpstream(
  input: GenerateCarouselInput,
): Promise<GenerateCarouselResult> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what the carousel should be about");
  }

  const slidesCount = Math.min(20, Math.max(1, input.slidesCount ?? 6));
  const language = input.language?.trim() || "ru";
  const brand = input.brand?.trim() || null;
  const styleName = toAiStyleName(input.styleName);

  const answers = (input.answers ?? [])
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 12);
  const questions = (input.questions ?? [])
    .map((q) => q.trim())
    .filter(Boolean)
    .slice(0, 12);
  const assets = (input.assets ?? [])
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 8);
  const references = styleName
    ? []
    : (input.references ?? [])
        .map((a) => a.trim())
        .filter(Boolean)
        .slice(0, 8);
  const selection = input.selection?.trim() || "";

  const payload = await fetchAiJson(
    "/generate",
    {
      topic,
      language,
      slides_count: slidesCount,
      ...(styleName ? { style_name: styleName } : {}),
      ...(brand ? { brand } : {}),
      ...(answers.length > 0 ? { answers } : {}),
      ...(questions.length > 0 ? { questions } : {}),
      ...(assets.length > 0 ? { assets } : {}),
      ...(references.length > 0 ? { references } : {}),
      ...(selection ? { selection } : {}),
    },
    { timeoutMs: TIMEOUT_MS, label: "Carousel generation" },
  );

  return parseGenerateResponse(payload, topic);
}

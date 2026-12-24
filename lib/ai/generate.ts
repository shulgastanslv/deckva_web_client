import { clipAgentFiles } from "@/lib/ai/files";
import {
  defaultSlidesCount,
  formatGeneratesMedia,
  parseAgentFormat,
} from "@/lib/ai/formats";
import { GENERATION_TIMEOUT_MS } from "@/lib/ai/generation-timeout";
import { runAgentJob } from "@/lib/ai/jobs";
import { parseGenerateResponse } from "@/lib/ai/parse-generate";
import type {
  GenerateCarouselInput,
  GenerateCarouselResult,
} from "@/lib/ai/types";
import { toCatalogAiStyleId } from "@/lib/studio/style-keys";

/** Queue deckva_ai `/jobs` (`agent.produce`) and wait for the design. */
export async function generateCarouselUpstream(
  input: GenerateCarouselInput,
): Promise<GenerateCarouselResult> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what the carousel should be about");
  }

  const format = parseAgentFormat(input.format);
  const slidesCount = Math.min(
    20,
    Math.max(1, input.slidesCount ?? defaultSlidesCount(format)),
  );
  const language = input.language?.trim() || "ru";
  const brand = input.brand?.trim() || null;
  const styleName = toCatalogAiStyleId(input.styleName);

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
  const files = clipAgentFiles(input.files ?? []);
  const generateMedia =
    input.generateMedia ?? formatGeneratesMedia(format);

  const payload = await runAgentJob(
    {
      prompt: topic,
      format,
      language,
      slides_count: slidesCount,
      generate_media: generateMedia,
      ...(styleName ? { style_name: styleName } : {}),
      ...(brand ? { brand } : {}),
      ...(answers.length > 0 ? { answers } : {}),
      ...(questions.length > 0 ? { questions } : {}),
      ...(assets.length > 0 ? { assets } : {}),
      ...(references.length > 0 ? { references } : {}),
      ...(selection ? { selection } : {}),
      ...(files.length > 0 ? { files } : {}),
      ...(input.imperfect ? { imperfect: true } : {}),
      ...(input.aspectRatio?.trim()
        ? { aspect_ratio: input.aspectRatio.trim() }
        : {}),
      ...(input.duration != null ? { duration: input.duration } : {}),
    },
    GENERATION_TIMEOUT_MS,
  );

  return parseGenerateResponse(payload, topic);
}

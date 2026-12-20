import { asRecord } from "@/lib/ai/json";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import type {
  GenerateCarouselContent,
  GenerateCarouselResult,
  GenerateSlideContent,
} from "@/lib/ai/types";

function parseSlide(value: unknown): GenerateSlideContent | null {
  const record = asRecord(value);
  if (!record) return null;
  return {
    mode: typeof record.mode === "string" ? record.mode : undefined,
    heading: typeof record.heading === "string" ? record.heading : undefined,
    about: typeof record.about === "string" ? record.about : undefined,
    imageUrl: typeof record.imageUrl === "string" ? record.imageUrl : null,
    imagePrompt:
      typeof record.imagePrompt === "string" ? record.imagePrompt : undefined,
    arenaQueries: Array.isArray(record.arenaQueries)
      ? record.arenaQueries.filter((q): q is string => typeof q === "string")
      : undefined,
  };
}

export function parseGenerateResponse(
  payload: unknown,
  topic: string,
): GenerateCarouselResult {
  const root = asRecord(payload);
  if (!root) throw new Error("AI generate returned an empty response");

  const content = (asRecord(root.content) ?? {}) as GenerateCarouselContent;
  const slidesRaw = Array.isArray(content.slides) ? content.slides : [];
  const slidesContent = slidesRaw
    .map(parseSlide)
    .filter((s): s is GenerateSlideContent => s !== null);

  const meta = asRecord(content.meta) ?? {};
  const style =
    typeof root.style === "string"
      ? root.style
      : typeof meta.style === "string"
        ? meta.style
        : "s_base";
  const language =
    typeof root.language === "string"
      ? root.language
      : typeof meta.language === "string"
        ? meta.language
        : "ru";
  const brand =
    typeof root.brand === "string"
      ? root.brand
      : typeof meta.brand === "string"
        ? meta.brand
        : null;
  const rawTitle =
    typeof meta.title === "string" && meta.title.trim()
      ? meta.title.trim()
      : topic;
  const title = (stripSelectedObjectHint(rawTitle) || stripSelectedObjectHint(topic) || topic).slice(
    0,
    80,
  );
  const slidePaths = Array.isArray(root.slides)
    ? root.slides.filter((s): s is string => typeof s === "string")
    : [];
  const outDir = typeof root.out_dir === "string" ? root.out_dir : "";
  // Prefer inline fabric object; legacy servers returned a filesystem path string.
  const fabricRaw = root.fabric;
  const fabricDoc =
    fabricRaw && typeof fabricRaw === "object" && !Array.isArray(fabricRaw)
      ? fabricRaw
      : null;

  return {
    runId: outDir || `gen_${Date.now()}`,
    topic,
    title,
    style,
    language,
    brand,
    content: { ...content, slides: slidesContent },
    slidesContent,
    fabricDoc,
    slidePaths,
  };
}

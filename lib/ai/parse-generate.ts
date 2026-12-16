import type {
  GenerateCarouselContent,
  GenerateCarouselResult,
  GenerateSlideContent,
} from "@/lib/ai/types";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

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
): Omit<GenerateCarouselResult, "entitlement"> {
  const root = asRecord(payload);
  if (!root) throw new Error("AI generate returned an empty response");

  const content = (asRecord(root.content) ?? {}) as GenerateCarouselContent;
  const slidesRaw = Array.isArray(content.slides) ? content.slides : [];
  const slidesContent = slidesRaw
    .map(parseSlide)
    .filter((s): s is GenerateSlideContent => s !== null);

  const style =
    typeof root.style === "string"
      ? root.style
      : typeof content.meta?.style === "string"
        ? content.meta.style
        : "s_base";
  const language =
    typeof root.language === "string"
      ? root.language
      : typeof content.meta?.language === "string"
        ? content.meta.language
        : "ru";
  const brand =
    typeof root.brand === "string"
      ? root.brand
      : typeof content.meta?.brand === "string"
        ? content.meta.brand
        : null;
  const title =
    typeof content.meta?.title === "string" && content.meta.title.trim()
      ? content.meta.title.trim()
      : topic.slice(0, 80);
  const slidePaths = Array.isArray(root.slides)
    ? root.slides.filter((s): s is string => typeof s === "string")
    : [];
  const outDir = typeof root.out_dir === "string" ? root.out_dir : "";

  return {
    runId: outDir || `gen_${Date.now()}`,
    topic,
    title,
    style,
    language,
    brand,
    content: { ...content, slides: slidesContent },
    slidesContent,
    slidePaths,
  };
}

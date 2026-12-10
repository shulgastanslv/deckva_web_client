import { parseAiPalette, type AiPalette } from "@/lib/ai/generate-palette";
import { normalizeFabricSlide } from "@/lib/ai/normalize-fabric";
import type { CarouselPostPack, GenerateCarouselResult } from "@/lib/ai/types";
import type { FabricCanvasJSON, RatioKey } from "@/lib/types";
import { isRatioKey } from "@/lib/templates/parse";

function parsePostPack(value: unknown): CarouselPostPack | undefined {
  if (!isRecord(value)) return undefined;
  const caption = typeof value.caption === "string" ? value.caption.trim() : "";
  const cta = typeof value.cta === "string" ? value.cta.trim() : "";
  const hashtags = Array.isArray(value.hashtags)
    ? value.hashtags
        .filter((tag): tag is string => typeof tag === "string")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean)
    : [];
  if (!caption && !cta && hashtags.length === 0) return undefined;
  return { caption, hashtags, cta };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isFabricSlide(value: unknown): value is FabricCanvasJSON {
  return isRecord(value) && Array.isArray(value.objects);
}

/** Parse `POST /cora/run` (or saved CORA JSON) into canvas-ready slides. */
export function parseCoraCarouselPayload(
  payload: unknown,
  fallbacks?: { topic?: string; aspectRatio?: RatioKey },
): Omit<GenerateCarouselResult, "entitlement"> {
  if (!isRecord(payload)) throw new Error("AI returned an empty response");

  if (payload.status === "failed") {
    throw new Error(
      typeof payload.error === "string" && payload.error.trim()
        ? payload.error
        : "Generation failed",
    );
  }

  const carousel = isRecord(payload.carousel) ? payload.carousel : payload;
  const fallbackTopic = fallbacks?.topic?.trim() || "Carousel";
  const fallbackRatio = fallbacks?.aspectRatio ?? "4:5";

  const title =
    (typeof payload.title === "string" && payload.title.trim()) ||
    (typeof carousel.title === "string" && carousel.title.trim()) ||
    fallbackTopic.slice(0, 80);

  const ratioRaw =
    (typeof payload.aspectRatio === "string" && payload.aspectRatio) ||
    (typeof carousel.aspectRatio === "string" && carousel.aspectRatio) ||
    fallbackRatio;
  const aspectRatio: RatioKey = isRatioKey(ratioRaw) ? ratioRaw : fallbackRatio;

  const slidesRaw = Array.isArray(carousel.slides) ? carousel.slides : [];
  const slides = slidesRaw
    .filter(isFabricSlide)
    .map((slide) => normalizeFabricSlide(slide));
  if (slides.length === 0) throw new Error("AI returned no slides");

  const width =
    typeof payload.width === "number"
      ? payload.width
      : typeof carousel.width === "number"
        ? carousel.width
        : 1080;
  const height =
    typeof payload.height === "number"
      ? payload.height
      : typeof carousel.height === "number"
        ? carousel.height
        : 1350;

  let palette: AiPalette | undefined;
  try {
    if (payload.palette) palette = parseAiPalette(payload.palette);
  } catch {
    palette = undefined;
  }

  const postPack = parsePostPack(payload.postPack);

  return {
    coraRunId:
      typeof payload.coraRunId === "string" ? payload.coraRunId : "cor_unknown",
    title,
    aspectRatio,
    width,
    height,
    slides,
    palette,
    ...(postPack ? { postPack } : {}),
    modelId:
      typeof payload.modelId === "string" ? payload.modelId : "unknown",
  };
}

import { stampImageFitTarget } from "@/lib/infinity/fit-image";
import { genFrameId } from "@/lib/keys";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
import { formatFrameSize, parseAgentFormat } from "@/lib/ai/formats";
import {
  emptyInfinityDocument,
  type GenerationHistoryItem,
  type InfinityDocument,
} from "@/lib/infinity/types";

export type GenerationSlideImage = {
  /** data URL or absolute http(s) URL */
  src: string;
};

/** Lay out generated slide images as clipped frames on an infinity document. */
export function buildGenerationDocument(input: {
  images: GenerationSlideImage[];
  historyItem?: GenerationHistoryItem;
  viewport?: InfinityDocument["viewport"];
  format?: string | null;
  framed?: boolean;
}): InfinityDocument {
  const objects: Record<string, unknown>[] = [];
  const size = formatFrameSize(parseAgentFormat(input.format));
  const framed = input.framed !== false;

  for (let i = 0; i < input.images.length; i += 1) {
    const image = input.images[i]!;
    const left = i * (size.width + SLIDE_GAP);
    if (!framed) {
      const slideImage = stampImageFitTarget(
        {
          type: "image",
          version: "6.0.0",
          originX: "left",
          originY: "top",
          left,
          top: 0,
          width: size.width,
          height: size.height,
          src: image.src,
          crossOrigin: "anonymous",
          selectable: true,
          name: `slide-${i + 1}`,
        },
        { width: size.width, height: size.height, mode: "cover" },
      );
      slideImage.left = left;
      slideImage.top = 0;
      objects.push(slideImage);
      continue;
    }
    const frameId = genFrameId(i + 1);

    objects.push({
      type: "rect",
      version: "6.0.0",
      originX: "left",
      originY: "top",
      left,
      top: 0,
      width: size.width,
      height: size.height,
      fill: "#ffffff",
      stroke: "#e5e5e5",
      strokeWidth: 1,
      selectable: true,
      name: "frame",
      infinityKind: "frame",
      infinityObjectId: frameId,
    });

    const slideImage = stampImageFitTarget(
      {
        type: "image",
        version: "6.0.0",
        originX: "left",
        originY: "top",
        left: 0,
        top: 0,
        width: size.width,
        height: size.height,
        src: image.src,
        crossOrigin: "anonymous",
        selectable: true,
        name: `slide-${i + 1}`,
        infinityFrameId: frameId,
      },
      { width: size.width, height: size.height, mode: "cover" },
    );
    slideImage.left = left;
    slideImage.top = 0;
    objects.push(slideImage);
  }

  const doc = emptyInfinityDocument(input.viewport);
  return {
    ...doc,
    objects,
    generationHistory: input.historyItem ? [input.historyItem] : [],
  };
}

function textHeight(text: string, size: number, width: number): number {
  const chars = Math.max(3, Math.floor(width / Math.max(8, size * 0.72)));
  const lines = text.split("\n").reduce((sum, part) => {
    if (!part) return sum + 1;
    return sum + Math.max(1, Math.ceil(part.length / chars));
  }, 0);
  return lines * size * 1.42 + 16;
}

/** Place a generated post as free text objects, without a slide frame. */
export function buildTextPostDocument(input: {
  title?: string | null;
  hook?: string | null;
  body?: string | null;
  cta?: string | null;
  hashtags?: string[] | null;
}): InfinityDocument {
  const blocks = [
    { text: (input.hook || input.title || "").trim(), size: 64, weight: "bold", role: "heading" },
    { text: (input.body || "").trim(), size: 36, weight: "normal", role: "body" },
    { text: (input.cta || "").trim(), size: 32, weight: "bold", role: "cta" },
    {
      text: (input.hashtags ?? []).map((tag) => tag.trim()).filter(Boolean).join(" "),
      size: 28,
      weight: "normal",
      role: "caption",
    },
  ];
  const objects: Record<string, unknown>[] = [];
  let top = 48;
  for (const block of blocks) {
    if (!block.text) continue;
    const height = textHeight(block.text, block.size, 960);
    objects.push({
      type: "textbox",
      version: "6.0.0",
      originX: "left",
      originY: "top",
      left: 60,
      top,
      width: 960,
      height,
      text: block.text,
      fontSize: block.size,
      fill: "#171717",
      fontFamily: "Manrope",
      fontWeight: block.weight,
      textAlign: "left",
      lineHeight: 1,
      selectable: true,
      name: block.role,
      infinityLayerRole: block.role,
    });
    top += height + 28;
  }
  return {
    ...emptyInfinityDocument(),
    objects,
  };
}

export function draftCanvasTitle(topic: string, fallback: string): string {
  const trimmed = topic.trim().replace(/\s+/g, " ");
  if (!trimmed) return fallback;
  if (trimmed.length <= 64) return trimmed;
  return `${trimmed.slice(0, 61).trimEnd()}…`;
}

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

export function draftCanvasTitle(topic: string, fallback: string): string {
  const trimmed = topic.trim().replace(/\s+/g, " ");
  if (!trimmed) return fallback;
  if (trimmed.length <= 64) return trimmed;
  return `${trimmed.slice(0, 61).trimEnd()}…`;
}

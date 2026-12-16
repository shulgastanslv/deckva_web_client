import { FabricImage, Rect, Textbox } from "fabric";

import type { GenerateCarouselResult } from "@/lib/ai/types";
import type { InfinityManager } from "@/lib/infinity/manager";
import {
  FRAME_H,
  FRAME_W,
  type GenerationHistoryItem,
} from "@/lib/infinity/types";

const GAP = 80;

type SlideContent = {
  mode?: string;
  heading?: string;
  about?: string;
  imageUrl?: string | null;
};

function asSlides(content: unknown): SlideContent[] {
  if (!content || typeof content !== "object") return [];
  const slides = (content as { slides?: unknown }).slides;
  if (!Array.isArray(slides)) return [];
  return slides.filter((s) => s && typeof s === "object") as SlideContent[];
}

function paletteOf(content: unknown): Record<string, string> {
  if (!content || typeof content !== "object") return {};
  const meta = (content as { meta?: { palette?: Record<string, string> } }).meta;
  return meta?.palette ?? {};
}

function brandOf(content: unknown): string {
  if (!content || typeof content !== "object") return "";
  const meta = (content as { meta?: { brand?: string } }).meta;
  return typeof meta?.brand === "string" ? meta.brand : "";
}

/** Lay out generate result as freeform frames on the infinity board. */
export async function placeGenerationOnCanvas(
  manager: InfinityManager,
  result: GenerateCarouselResult,
  origin?: { left: number; top: number },
): Promise<GenerationHistoryItem> {
  const canvas = manager.canvas;
  const slides =
    result.slidesContent.length > 0
      ? result.slidesContent
      : asSlides(result.content);
  const palette = paletteOf(result.content);
  const brand = result.brand ?? brandOf(result.content);
  const bg = palette.bg ?? "#ffffff";
  const text = palette.text ?? "#171717";
  const secondary = palette.secondary ?? "#737373";

  const startLeft = origin?.left ?? 0;
  const startTop = origin?.top ?? 0;
  const previewUrls: string[] = [];

  await manager.runSilent(async () => {
    for (let i = 0; i < slides.length; i += 1) {
      const slide = slides[i]!;
      const left = startLeft + i * (FRAME_W + GAP);
      const top = startTop;

      canvas.add(
        new Rect({
          left,
          top,
          width: FRAME_W,
          height: FRAME_H,
          fill: bg,
          stroke: "#e5e5e5",
          strokeWidth: 2,
          selectable: true,
          name: `slide-${i + 1}`,
        }),
      );

      if (slide.imageUrl) {
        previewUrls.push(slide.imageUrl);
        try {
          const img = await FabricImage.fromURL(slide.imageUrl, {
            crossOrigin: "anonymous",
          });
          const scale = Math.max(
            FRAME_W / Math.max(1, img.width ?? 1),
            FRAME_H / Math.max(1, img.height ?? 1),
          );
          img.set({
            left,
            top,
            scaleX: scale,
            scaleY: scale,
            selectable: true,
          });
          canvas.add(img);
        } catch {
          // Remote image may fail CORS — keep frame + text.
        }
      }

      if (slide.heading) {
        canvas.add(
          new Textbox(slide.heading, {
            left: left + 80,
            top: top + 120,
            width: 920,
            fontSize: 64,
            fill: text,
            fontFamily: "Inter, sans-serif",
            fontWeight: "bold",
            selectable: true,
            editable: true,
          }),
        );
      }

      if (slide.about) {
        canvas.add(
          new Textbox(slide.about, {
            left: left + 80,
            top: top + 900,
            width: 920,
            fontSize: 36,
            fill: secondary,
            fontFamily: "Inter, sans-serif",
            selectable: true,
            editable: true,
          }),
        );
      }

      if (brand) {
        canvas.add(
          new Textbox(brand, {
            left: left + 80,
            top: top + 1250,
            width: 500,
            fontSize: 28,
            fill: text,
            fontFamily: "Inter, sans-serif",
            selectable: true,
            editable: true,
          }),
        );
      }

      canvas.add(
        new Textbox(`${i + 1}/${slides.length}`, {
          left: left + 900,
          top: top + 1250,
          width: 120,
          fontSize: 28,
          fill: text,
          fontFamily: "Inter, sans-serif",
          selectable: true,
          editable: true,
        }),
      );
    }
  });

  const item: GenerationHistoryItem = {
    id: result.runId || `gen_${Date.now()}`,
    topic: result.topic,
    style: result.style,
    language: result.language,
    brand: brand || null,
    createdAt: new Date().toISOString(),
    slideCount: slides.length,
    previewUrls,
  };

  manager.setGenerationHistory([item, ...manager.getGenerationHistory()]);
  manager.commit();
  return item;
}

export function estimateBoardWidth(slideCount: number) {
  if (slideCount <= 0) return 0;
  return slideCount * FRAME_W + (slideCount - 1) * GAP;
}

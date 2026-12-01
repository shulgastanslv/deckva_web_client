import type { Canvas, FabricObject } from "fabric";
import {
  applyTextStyleToSlide,
  type TextStyleDef,
  type TextStyleId,
} from "@/lib/canvas/document";
import { applyStyleOnCanvas } from "@/lib/canvas/paint-live";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import { useCanvasStore } from "@/store/useCanvasStore";

type StyledText = FabricObject & {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string | number;
  lineHeight?: number;
  charSpacing?: number;
  fill?: unknown;
  getObjects?: () => FabricObject[];
};

const TEXT_TYPES = new Set(["text", "i-text", "textbox"]);

function resolveTextSource(obj: FabricObject): StyledText {
  const node = obj as StyledText;
  if (TEXT_TYPES.has(obj.type ?? "")) return node;
  if (obj.type === "activeselection" && typeof node.getObjects === "function") {
    const first = node.getObjects().find((child) => TEXT_TYPES.has(child.type ?? ""));
    if (first) return first as StyledText;
  }
  return node;
}

/** Snapshot the live text object into a cascadeable text-style def. */
export function textStyleFromObject(obj: FabricObject): TextStyleDef {
  const node = resolveTextSource(obj);
  const fill = typeof node.fill === "string" ? node.fill : undefined;
  return {
    fontFamily: typeof node.fontFamily === "string" ? node.fontFamily : "Inter",
    fontSize: typeof node.fontSize === "number" ? node.fontSize : 32,
    fontWeight: String(node.fontWeight ?? "400"),
    lineHeight: typeof node.lineHeight === "number" ? node.lineHeight : 1.16,
    charSpacing: typeof node.charSpacing === "number" ? node.charSpacing : 0,
    ...(fill ? { fill } : {}),
  };
}

/**
 * Paint a named text style onto the chosen slides (or every slide when
 * `slideIds` is null). Updates document styles when cascading to all.
 */
export function applyTextStyleAcrossSlides(input: {
  styleId: TextStyleId;
  style: TextStyleDef;
  slideIds: number[] | null;
  canvas?: Canvas | null;
  commit?: () => void;
}): void {
  const { styleId, style, slideIds, canvas, commit } = input;
  if (slideIds && slideIds.length === 0) return;

  const store = useCanvasStore.getState();
  if (!slideIds) store.setTextStyle(styleId, style);

  const chosen = slideIds ? new Set(slideIds) : null;
  const touched = store.slides
    .filter((slide) => !chosen || chosen.has(slide.id))
    .map((slide) => slide.id);

  store.setSlides(
    store.slides.map((slide) =>
      !chosen || chosen.has(slide.id)
        ? {
            ...slide,
            canvasJSON: applyTextStyleToSlide(slide.canvasJSON, styleId, style),
            thumbnail: slide.id === store.currentSlideId ? slide.thumbnail : null,
          }
        : slide,
    ),
  );

  if (canvas && (!chosen || chosen.has(store.currentSlideId))) {
    applyStyleOnCanvas(canvas, styleId, style);
    commit?.();
  }

  store.setDirty(true);
  scheduleSlideThumbnailHydration(touched);
}

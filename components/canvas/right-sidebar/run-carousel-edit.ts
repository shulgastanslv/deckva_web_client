import type { Canvas, FabricObject } from "fabric";

import { editCarousel } from "@/actions/ai";
import { applyEditPatch, buildEditDocument } from "@/lib/ai/edit-document";
import { TEXT_STYLES } from "@/lib/canvas/document";
import type { CanvasManager } from "@/lib/canvas/manager";
import type { SlidesController } from "@/lib/canvas/slides";
import { preloadSlideFonts } from "@/lib/fonts/slide-fonts";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import { useCanvasStore } from "@/store/useCanvasStore";

const MODEL_KEY = "studio_ai_model";

function readModelId(): string | undefined {
  try {
    return localStorage.getItem(MODEL_KEY)?.trim() || undefined;
  } catch {
    return undefined;
  }
}

export function focusIdsFromCanvas(canvas: Canvas, slideIndex: number): string[] {
  const selected = new Set(canvas.getActiveObjects());
  if (selected.size === 0) return [];
  const ids: string[] = [];
  const walk = (objects: FabricObject[], prefix: string) => {
    objects.forEach((obj, index) => {
      const path = prefix ? `${prefix}.${index}` : String(index);
      if (selected.has(obj)) ids.push(`${slideIndex}:${path}`);
      if (obj.type === "group") {
        const kids = (obj as FabricObject & { getObjects?: () => FabricObject[] }).getObjects?.();
        if (kids) walk(kids, path);
      }
    });
  };
  walk(canvas.getObjects(), "");
  return ids;
}

export class EditCancelled extends Error {
  constructor() {
    super("cancelled");
    this.name = "EditCancelled";
  }
}

/** Applies one editor instruction to the open carousel. Throws if nothing changed. */
export async function runCarouselEdit(input: {
  instruction: string;
  locale: string;
  manager: CanvasManager;
  slidesController: SlidesController;
  /** Selection limits the edit to the active objects. Deck ignores the selection. */
  scope: "selection" | "deck";
  doneLabel: string;
  isCancelled?: () => boolean;
}): Promise<{ summary: string }> {
  const text = input.instruction.trim();
  if (text.length < 2) throw new Error("Describe what should change");

  input.slidesController.saveCurrent({ thumbnail: false });
  const snap = useCanvasStore.getState();
  const slideIndex = Math.max(
    0,
    snap.slides.findIndex((slide) => slide.id === snap.currentSlideId),
  );
  const focusIds =
    input.scope === "selection"
      ? focusIdsFromCanvas(input.manager.canvas, slideIndex)
      : [];
  const document = buildEditDocument({
    title: snap.projectTitle,
    aspectRatio: snap.currentRatio,
    palette: snap.palette,
    slides: snap.slides,
    focusIds,
  });
  const result = await editCarousel({
    instruction: text,
    language: input.locale,
    document,
    modelId: readModelId(),
  });
  if (input.isCancelled?.()) throw new EditCancelled();
  if (result.success === false) throw new Error(result.error);

  const applied = applyEditPatch(
    useCanvasStore.getState().slides.map((slide) => slide.canvasJSON),
    result.data,
  );
  if (!applied.changed) {
    throw new Error(result.data.summary?.trim() || "Nothing changed");
  }
  if (input.isCancelled?.()) throw new EditCancelled();

  const store = useCanvasStore.getState();
  if (result.data.palette) {
    store.setPalette({ ...store.palette, ...result.data.palette });
  }
  if (result.data.fontFamily) {
    for (const style of TEXT_STYLES) {
      const current = useCanvasStore.getState().textStyles[style.id];
      useCanvasStore.getState().setTextStyle(style.id, {
        ...current,
        fontFamily: result.data.fontFamily!,
      });
    }
  }

  const latest = useCanvasStore.getState();
  const nextSlides = latest.slides.map((slide, index) => {
    const canvasJSON = applied.slides[index] ?? slide.canvasJSON;
    return canvasJSON === slide.canvasJSON ? slide : { ...slide, canvasJSON, thumbnail: null };
  });
  if (input.isCancelled?.()) throw new EditCancelled();
  latest.setSlides(nextSlides);
  await preloadSlideFonts(nextSlides.map((slide) => slide.canvasJSON));
  if (input.isCancelled?.()) throw new EditCancelled();
  await input.slidesController.loadCurrent();
  useCanvasStore.getState().setDirty(true);
  scheduleSlideThumbnailHydration(nextSlides.map((slide) => slide.id));
  return { summary: result.data.summary?.trim() || input.doneLabel };
}

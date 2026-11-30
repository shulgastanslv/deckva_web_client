"use client";

import type { Dispatch, SetStateAction } from "react";
import type { FabricObject } from "fabric";
import { useCanvasManager } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";
import { alignSelected, type ObjectAlign } from "@/lib/canvas/align";
import {
  applyTextStyleToSlide,
  type PaletteSlot,
  type ProjectPalette,
  type TextStyleDef,
  type TextStyleId,
} from "@/lib/canvas/document";
import { applyStyleOnCanvas, refreshCanvasFonts } from "@/lib/canvas/paint-live";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import type { InspectedProperties } from "@/components/canvas/right-sidebar/types";

type SetForm = Dispatch<SetStateAction<InspectedProperties | null>>;

export function useStyleActions(
  setFormValues: SetForm,
  updateSelected: (patch: Partial<FabricObject>) => void,
  boundStyle: TextStyleId | null,
  setStyleOffer: (id: TextStyleId | null) => void,
  palette: ProjectPalette,
) {
  const manager = useCanvasManager();

  const applyStyleToSlides = (ids: number[] | null) => {
    if (!manager || !boundStyle) return;
    const active = manager.getActiveObject() as FabricObject & {
      fontFamily?: string;
      fontSize?: number;
      fontWeight?: string | number;
      lineHeight?: number;
    };
    if (!active) return;
    if (ids && ids.length === 0) return;
    const next: TextStyleDef = {
      fontFamily: typeof active.fontFamily === "string" ? active.fontFamily : "Inter",
      fontSize: typeof active.fontSize === "number" ? active.fontSize : 32,
      fontWeight: String(active.fontWeight ?? "400"),
      lineHeight: typeof active.lineHeight === "number" ? active.lineHeight : 1.16,
    };
    const store = useCanvasStore.getState();
    if (!ids) store.setTextStyle(boundStyle, next);
    const chosen = ids ? new Set(ids) : null;
    const touched = store.slides
      .filter((slide) => !chosen || chosen.has(slide.id))
      .map((slide) => slide.id);
    store.setSlides(
      store.slides.map((slide) =>
        !chosen || chosen.has(slide.id)
          ? {
              ...slide,
              canvasJSON: applyTextStyleToSlide(slide.canvasJSON, boundStyle, next),
              thumbnail: slide.id === store.currentSlideId ? slide.thumbnail : null,
            }
          : slide,
      ),
    );
    if (!chosen || chosen.has(store.currentSlideId)) {
      applyStyleOnCanvas(manager.canvas, boundStyle, next);
      manager.commit();
    }
    store.setDirty(true);
    scheduleSlideThumbnailHydration(touched);
    setStyleOffer(null);
  };

  const assignFillSlot = (slot: string) => {
    const color = palette[slot as PaletteSlot];
    if (!color) return;
    setFormValues((prev) =>
      prev ? { ...prev, fill: color, gradientFrom: null, gradientTo: null } : null,
    );
    updateSelected({ fill: color, swibpSlot: slot } as Partial<FabricObject>);
  };

  const alignSelection = (mode: ObjectAlign) => {
    if (!manager) return;
    alignSelected(manager.canvas, mode);
    manager.commit();
  };

  const changeFont = (family: string, offer: boolean, setFontOffer: (family: string | null) => void) => {
    setFormValues((prev) => (prev ? { ...prev, fontFamily: family } : null));
    updateSelected({ fontFamily: family } as Partial<FabricObject>);
    if (offer) setFontOffer(family);
    if (manager) refreshCanvasFonts(manager.canvas);
  };

  return { applyStyleToSlides, assignFillSlot, alignSelection, changeFont };
}

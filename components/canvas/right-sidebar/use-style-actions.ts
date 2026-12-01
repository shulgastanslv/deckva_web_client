"use client";

import type { Dispatch, SetStateAction } from "react";
import type { FabricObject } from "fabric";
import { useCanvasManager } from "@/context/canvas-manager";
import { alignSelected, type ObjectAlign } from "@/lib/canvas/align";
import {
  type PaletteSlot,
  type ProjectPalette,
  type TextStyleId,
} from "@/lib/canvas/document";
import {
  applyTextStyleAcrossSlides,
  textStyleFromObject,
} from "@/lib/canvas/apply-text-style";
import { refreshCanvasFonts } from "@/lib/canvas/paint-live";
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
    const active = manager.getActiveObject();
    if (!active) return;
    applyTextStyleAcrossSlides({
      styleId: boundStyle,
      style: textStyleFromObject(active),
      slideIds: ids,
      canvas: manager.canvas,
      commit: () => manager.commit(),
    });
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

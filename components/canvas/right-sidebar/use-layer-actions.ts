"use client";

import type { Dispatch, SetStateAction } from "react";
import { FabricImage, type FabricObject } from "fabric";
import { useCanvasManager } from "@/context/canvas-manager";
import { getActiveImageSource } from "@/lib/image/apply-deckva-tools";
import {
  nestedFrameOf,
  rememberNestedImageFrame,
  replaceImageCover,
  type NestedImageMeta,
} from "@/lib/canvas/image-cover";
import { canUngroup, groupSelection, ungroupSelection } from "@/lib/canvas/group";
import { copyStyleFromSelection, pasteObjectStyle } from "@/lib/canvas/style-clipboard";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import type { InspectedProperties } from "@/components/canvas/right-sidebar/types";

type SetForm = Dispatch<SetStateAction<InspectedProperties | null>>;

export function useLayerActions(
  formValues: InspectedProperties | null,
  setFormValues: SetForm,
  selectedObject: FabricObject | null,
  copiedStyle: boolean,
) {
  const manager = useCanvasManager();
  const canvas = manager?.canvas ?? null;

  const applyCrop = async (dataUrl: string) => {
    if (!manager || !selectedObject || selectedObject.type !== "image") return;
    const img = selectedObject as FabricImage;
    await manager.runBatched(async () => {
      // Keep the on-canvas frame the image was nested in; only swap pixels.
      rememberNestedImageFrame(img, getActiveImageSource(img));
      const nest = nestedFrameOf(img);
      await replaceImageCover(img, dataUrl, { frame: nest });
    });
  };

  const resetCrop = async () => {
    if (!manager || !selectedObject || selectedObject.type !== "image") return;
    const img = selectedObject as FabricImage & NestedImageMeta;
    const original = img.swibpOriginalSrc;
    if (!original) return;
    await manager.runBatched(async () => {
      const nest = nestedFrameOf(img);
      await replaceImageCover(img, original, { frame: nest });
    });
  };

  return {
    applyCrop,
    resetCrop,
    groupSelected: () => {
      if (!manager || (canvas?.getActiveObjects().length ?? 0) < 2) return;
      manager.transact(() => groupSelection(manager.canvas));
    },
    ungroupSelected: () => {
      if (!manager || !canUngroup(selectedObject)) return;
      manager.transact(() => ungroupSelection(manager.canvas));
    },
    copyStyle: () => {
      if (canvas) copyStyleFromSelection(canvas);
    },
    pasteStyle: () => {
      if (!manager || !copiedStyle) return;
      manager.transact(() => pasteObjectStyle(manager.canvas));
    },
    bringForward: () => {
      const active = canvas?.getActiveObject();
      if (!active || !canvas) return;
      canvas.bringObjectForward(active);
      canvas.requestRenderAll();
      manager?.commit();
    },
    sendBackward: () => {
      const active = canvas?.getActiveObject();
      if (!active || !canvas) return;
      canvas.sendObjectBackwards(active);
      canvas.requestRenderAll();
      manager?.commit();
    },
    toggleLock: () => {
      if (!canvas || !formValues) return;
      const objects = canvas.getActiveObjects();
      if (objects.length === 0) return;
      const next = !formValues.isLocked;
      setFormValues((prev) => (prev ? { ...prev, isLocked: next } : null));
      for (const obj of objects) {
        obj.set({
          lockMovementX: next,
          lockMovementY: next,
          lockRotation: next,
          lockScalingX: next,
          lockScalingY: next,
          lockSkewingX: next,
          lockSkewingY: next,
          hasControls: !next,
        });
      }
      canvas.requestRenderAll();
      manager?.commit();
    },
  };
}

export function openCropFromSelection(
  selectedObject: FabricObject | null,
  setCropSrc: (src: string | null) => void,
) {
  if (!selectedObject || selectedObject.type !== "image") return;
  try {
    const img = selectedObject as FabricImage & NestedImageMeta;
    // Prefer the pre-crop bitmap so Reset / re-crop start from the original.
    const src = img.swibpOriginalSrc || getActiveImageSource(img);
    rememberNestedImageFrame(img, getActiveImageSource(img));
    setCropSrc(src);
  } catch (err) {
    reportError(err, messages.errors.imageTool);
  }
}

"use client";

import type { Dispatch, SetStateAction } from "react";
import { FabricImage, type FabricObject, Rect, Shadow as FabricShadow } from "fabric";
import { useCanvasManager } from "@/context/canvas-manager";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import { replaceImageCover } from "@/lib/canvas/image-cover";
import { canFillShape } from "@/lib/canvas/objects";
import { applyMask, linearGradient, type MaskKind } from "@/lib/canvas/object-appearance";
import { isTextbox, setTextResizeMode } from "@/lib/canvas/text-fit";
import { relayoutText } from "@/lib/canvas/paint-live";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import type { InspectedProperties } from "@/components/canvas/right-sidebar/types";

type SetForm = Dispatch<SetStateAction<InspectedProperties | null>>;

export function useAppearanceActions(
  formValues: InspectedProperties | null,
  setFormValues: SetForm,
  selectedObject: FabricObject | null,
  updateSelected: (patch: Partial<FabricObject>) => void,
) {
  const manager = useCanvasManager();
  const canvas = manager?.canvas;

  const setMask = (kind: MaskKind) => {
    if (!manager || !canvas) return;
    const objects = canvas.getActiveObjects();
    if (objects.length === 0) return;
    for (const obj of objects) applyMask(obj, kind);
    setFormValues((prev) => (prev ? { ...prev, mask: kind } : null));
    canvas.requestRenderAll();
    manager.commit();
  };

  const setGradient = (from: string, to: string) => {
    setFormValues((prev) =>
      prev ? { ...prev, fill: from, gradientFrom: from, gradientTo: to } : null,
    );
    updateSelected({ fill: linearGradient(from, to), swibpSlot: "" } as Partial<FabricObject>);
  };

  const clearGradient = () => {
    const solid = formValues?.gradientFrom || formValues?.fill || "#000000";
    setFormValues((prev) =>
      prev ? { ...prev, fill: solid, gradientFrom: null, gradientTo: null } : null,
    );
    updateSelected({ fill: solid } as Partial<FabricObject>);
  };

  const updateCornerRadius = (radius: number) => {
    if (!selectedObject || !canvas) return;
    setFormValues((prev) => (prev ? { ...prev, rx: radius } : null));
    if (selectedObject.type === "rect") {
      updateSelected({ rx: radius, ry: radius } as Partial<FabricObject>);
      return;
    }
    if (selectedObject.type !== "image") return;
    const img = selectedObject as FabricImage & { rx?: number; swibpMask?: string };
    img.set("rx" as keyof FabricImage, radius);
    if (radius > 0) {
      img.swibpMask = "";
      img.clipPath = new Rect({
        width: Math.max(1, img.width || 1),
        height: Math.max(1, img.height || 1),
        rx: radius,
        ry: radius,
        originX: "center",
        originY: "center",
        left: 0,
        top: 0,
      });
    } else {
      img.clipPath = undefined;
    }
    img.dirty = true;
    canvas.requestRenderAll();
    canvas.fire("object:modified");
  };

  const toggleShadow = (enable: boolean) => {
    if (!canvas || !formValues) return;
    const objects = canvas.getActiveObjects();
    if (objects.length === 0) return;
    for (const obj of objects) {
      obj.set({
        shadow: enable
          ? new FabricShadow({
              color: formValues.shadowColor,
              blur: formValues.shadowBlur,
              offsetX: formValues.shadowOffsetX,
              offsetY: formValues.shadowOffsetY,
            })
          : null,
      });
    }
    setFormValues((prev) => (prev ? { ...prev, hasShadow: enable } : null));
    canvas.requestRenderAll();
    manager?.commit();
  };

  const updateShadowProp = (
    key: "shadowColor" | "shadowBlur" | "shadowOffsetX" | "shadowOffsetY",
    val: unknown,
  ) => {
    if (!canvas || !formValues) return;
    const nextValues = { ...formValues, [key]: val };
    setFormValues(nextValues);
    if (!nextValues.hasShadow) return;
    for (const obj of canvas.getActiveObjects()) {
      obj.set({
        shadow: new FabricShadow({
          color: nextValues.shadowColor,
          blur: nextValues.shadowBlur,
          offsetX: nextValues.shadowOffsetX,
          offsetY: nextValues.shadowOffsetY,
        }),
      });
    }
    canvas.requestRenderAll();
    manager?.commit();
  };

  const setWidth = (val: number) => {
    setFormValues((prev) => (prev ? { ...prev, width: val } : null));
    if (!selectedObject || val <= 0) return;
    if (isTextbox(selectedObject)) {
      selectedObject.set({ width: val, scaleX: 1, scaleY: 1 });
      setTextResizeMode(selectedObject, "auto-height");
      relayoutText(selectedObject);
    } else {
      selectedObject.scaleToWidth(val);
    }
    canvas?.requestRenderAll();
    canvas?.fire("object:modified");
  };

  const setHeight = (val: number) => {
    setFormValues((prev) => (prev ? { ...prev, height: val } : null));
    if (!selectedObject || val <= 0) return;
    if (isTextbox(selectedObject)) {
      relayoutText(selectedObject);
      setFormValues((prev) => (prev ? { ...prev, height: selectedObject.height ?? val } : null));
    } else {
      selectedObject.scaleToHeight(val);
    }
    canvas?.requestRenderAll();
    canvas?.fire("object:modified");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const intoShape = canFillShape(selectedObject?.type);
    void fileToDataUrl(file)
      .then(async (dataUrl) => {
        if (intoShape && selectedObject && manager) {
          await manager.objects.fillFrameWithImage(selectedObject, dataUrl);
          manager.commit();
          return;
        }
        if (!selectedObject || selectedObject.type !== "image" || !canvas || !manager) return;
        const imgObj = selectedObject as FabricImage;
        if (typeof imgObj.setSrc !== "function") return;
        await replaceImageCover(imgObj, dataUrl);
        canvas.requestRenderAll();
        manager.commit();
        setFormValues((prev) => (prev ? { ...prev, src: dataUrl } : null));
      })
      .catch((err) => reportError(err, messages.errors.addImage));
    event.target.value = "";
  };

  return {
    setMask,
    setGradient,
    clearGradient,
    updateCornerRadius,
    toggleShadow,
    updateShadowProp,
    setWidth,
    setHeight,
    handleFileUpload,
  };
}

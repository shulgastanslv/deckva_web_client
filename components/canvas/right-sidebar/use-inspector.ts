"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { FabricImage, type FabricObject } from "fabric";
import { AlignLeftIcon as AlignLeft } from "@/components/icons/align-left";
import { AlignCenterIcon as AlignCenter } from "@/components/icons/align-center";
import { AlignRightIcon as AlignRight } from "@/components/icons/align-right";
import { AlignJustifyIcon as AlignJustify } from "@/components/icons/align-justify";
import { useSelectedObject } from "@/hooks/use-selected-object";
import { useCanvasManager } from "@/context/canvas-manager";
import { useImageTools } from "@/components/canvas/use-image-tools";
import { canFillShape } from "@/lib/canvas/objects";
import { getActiveImageSource } from "@/lib/image/apply-deckva-tools";
import { loadGoogleFont, normalizeFontFamily } from "@/lib/fonts/google-fonts";
import { refreshCanvasFonts } from "@/lib/canvas/paint-live";
import { paletteSlot, textStyleId } from "@/lib/canvas/document";
import { useCanvasStore } from "@/store/useCanvasStore";
import {
  hasCopiedStyle,
  subscribeCopiedStyle,
} from "@/lib/canvas/style-clipboard";
import { isCodeBlock } from "@/lib/canvas/code-block";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import type { InspectorApi } from "@/components/canvas/right-sidebar/inspector-context";
import { readInspected } from "@/components/canvas/right-sidebar/read-inspected";
import { useAppearanceActions } from "@/components/canvas/right-sidebar/use-appearance-actions";
import { useStyleActions } from "@/components/canvas/right-sidebar/use-style-actions";
import { useTextActions } from "@/components/canvas/right-sidebar/use-text-actions";
import { useLayerActions } from "@/components/canvas/right-sidebar/use-layer-actions";
import type { InspectedProperties } from "@/components/canvas/right-sidebar/types";

export function useInspectorState(): InspectorApi {
  const t = useTranslations("editor.inspector");
  const tc = useTranslations("common");
  const te = useTranslations("editor");
  const { selectedObject, updateSelected } = useSelectedObject();
  const manager = useCanvasManager();
  const copiedStyle = useSyncExternalStore(subscribeCopiedStyle, hasCopiedStyle, () => false);
  const [formValues, setFormValues] = useState<InspectedProperties | null>(null);
  const [styleOffer, setStyleOffer] = useState<InspectorApi["styleOffer"]>(null);
  const [fontOffer, setFontOffer] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const palette = useCanvasStore((s) => s.palette);
  const markedSlideIds = useCanvasStore((s) => s.markedSlideIds);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const imageTools = useImageTools();
  const canvas = manager?.canvas ?? null;

  useEffect(() => {
    if (!manager) return;
    return manager.on("cropImage", (target) => {
      try {
        setCropSrc(getActiveImageSource(target as FabricImage));
      } catch (err) {
        reportError(err, messages.errors.imageTool);
      }
    });
  }, [manager]);

  useEffect(() => {
    setStyleOffer(null);
    if (!selectedObject) {
      setFormValues(null);
      return;
    }
    const subject =
      selectedObject.type === "activeselection"
        ? (selectedObject as FabricObject & { getObjects: () => FabricObject[] }).getObjects()[0]
        : selectedObject;
    if (!subject) {
      setFormValues(null);
      return;
    }
    const next = readInspected(subject);
    setFormValues(next);
    const family = next.fontFamily ? normalizeFontFamily(next.fontFamily) : null;
    if (family && manager) {
      const target = manager.canvas;
      void loadGoogleFont(family).then(() => refreshCanvasFonts(target));
    }
    // Match the previous inspector: refresh when the selection identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedObject]);

  const updateProp: InspectorApi["updateProp"] = (key, value, fabricKey = key) => {
    setFormValues((prev) => (prev ? { ...prev, [key]: value } : null));
    updateSelected({ [fabricKey]: value } as Partial<FabricObject>);
  };

  const appearance = useAppearanceActions(formValues, setFormValues, selectedObject, updateSelected);
  const boundStyle = textStyleId((selectedObject as { swibpStyle?: unknown } | null)?.swibpStyle);
  const boundSlot = paletteSlot((selectedObject as { swibpSlot?: unknown } | null)?.swibpSlot);
  const style = useStyleActions(setFormValues, updateSelected, boundStyle, setStyleOffer, palette);
  const layers = useLayerActions(formValues, setFormValues, selectedObject, copiedStyle);
  const text = useTextActions(
    formValues,
    setFormValues,
    updateSelected,
    updateProp,
    canvasDimensions.width,
  );

  const selectedCount = canvas?.getActiveObjects().length ?? 0;
  const isMulti = selectedCount >= 2;
  const sharedText =
    isMulti &&
    (canvas?.getActiveObjects() ?? []).every(
      (obj) => obj.type === "text" || obj.type === "i-text" || obj.type === "textbox",
    );
  const isText =
    formValues?.type === "text" || formValues?.type === "i-text" || formValues?.type === "textbox";
  const isImage = formValues?.type === "image";
  const isCode = isCodeBlock(selectedObject);
  const codeLabel = isCode ? t("code") : tc("group");

  const typeLabel: Record<string, string> = {
    rect: te("elements.rectangle"),
    circle: te("elements.circle"),
    triangle: te("elements.triangle"),
    image: t("image"),
    text: t("text"),
    "i-text": t("text"),
    textbox: t("text"),
    path: t("shape"),
    group: codeLabel,
  };

  return {
    selectedObject,
    canvas,
    manager,
    formValues,
    setFormValues,
    copiedStyle,
    fileInputRef,
    isMulti,
    sharedText,
    selectedCount,
    panelTitle: isMulti
      ? t("selection")
      : formValues
        ? (typeLabel[formValues.type] ?? formValues.type)
        : t("properties"),
    isText,
    isImage,
    isCode,
    canImportImage: canFillShape(formValues?.type),
    canHaveRadius: formValues?.type === "rect" || isImage,
    palette,
    markedSlideIds,
    canvasDimensions,
    styleOffer,
    setStyleOffer,
    fontOffer,
    setFontOffer,
    boundSlot,
    textAlignOptions: [
      { id: "left", icon: AlignLeft, title: t("alignLeft") },
      { id: "center", icon: AlignCenter, title: t("alignCenter") },
      { id: "right", icon: AlignRight, title: t("alignRight") },
      { id: "justify", icon: AlignJustify, title: t("justify") },
    ],
    cropSrc,
    setCropSrc,
    applyCrop: layers.applyCrop,
    resetCrop: layers.resetCrop,
    canEnhance: imageTools.canRun,
    enhanceBusy: imageTools.busy,
    enhanceError: imageTools.error,
    enhanceScale: imageTools.scale,
    setEnhanceScale: imageTools.setScale,
    develop: imageTools.develop,
    retryImageTool: () => void imageTools.retry(),
    removeBackground: imageTools.removeBackground,
    upscale: () => imageTools.upscale(),
    magicLayer: imageTools.magicLayer,
    imageToolBusy: Boolean(imageTools.busy),
    updateProp,
    updateSelected,
    groupSelected: layers.groupSelected,
    ungroupSelected: layers.ungroupSelected,
    copyStyle: layers.copyStyle,
    pasteStyle: layers.pasteStyle,
    ...appearance,
    ...text,
    bringForward: layers.bringForward,
    sendBackward: layers.sendBackward,
    toggleLock: layers.toggleLock,
    noteStyleEdit: () => {
      if (boundStyle) setStyleOffer(boundStyle);
    },
    applyStyleToSlides: style.applyStyleToSlides,
    applyStyleToCarousel: () => style.applyStyleToSlides(null),
    assignFillSlot: style.assignFillSlot,
    alignSelection: style.alignSelection,
    changeFont: (family, offer) => style.changeFont(family, offer, setFontOffer),
  };
}

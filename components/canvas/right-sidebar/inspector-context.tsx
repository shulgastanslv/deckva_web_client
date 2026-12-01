"use client";

import { createContext, useContext, type Dispatch, type RefObject, type SetStateAction } from "react";
import type { FabricObject } from "fabric";
import type { CanvasManager } from "@/lib/canvas/manager";
import type { ObjectAlign } from "@/lib/canvas/align";
import type { MaskKind } from "@/lib/canvas/object-appearance";
import type { ProjectPalette, TextStyleId } from "@/lib/canvas/document";
import type { ListKind } from "@/lib/canvas/text-format";
import type { TextRefactorKind } from "@/lib/canvas/text-refactor";
import type { ImageDevelop, ImageToolId } from "@/components/canvas/use-image-tools";
import type { UpscaleScale } from "@/actions/image-tools";
import type { InspectedProperties, TextAlign } from "@/components/canvas/right-sidebar/types";

export type InspectorApi = {
  selectedObject: FabricObject | null;
  canvas: CanvasManager["canvas"] | null;
  manager: CanvasManager | null;
  formValues: InspectedProperties | null;
  setFormValues: Dispatch<SetStateAction<InspectedProperties | null>>;
  copiedStyle: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  isMulti: boolean;
  sharedText: boolean;
  selectedCount: number;
  panelTitle: string;
  isText: boolean;
  isImage: boolean;
  isCode: boolean;
  canImportImage: boolean;
  canHaveRadius: boolean;
  palette: ProjectPalette;
  markedSlideIds: number[];
  canvasDimensions: { width: number; height: number };
  styleOffer: TextStyleId | null;
  setStyleOffer: (id: TextStyleId | null) => void;
  fontOffer: string | null;
  setFontOffer: (family: string | null) => void;
  boundSlot: string | null;
  textAlignOptions: ReadonlyArray<{ id: TextAlign; icon: React.ElementType; title: string }>;
  cropSrc: string | null;
  setCropSrc: (src: string | null) => void;
  applyCrop: (dataUrl: string) => Promise<void>;
  resetCrop: () => Promise<void>;
  canEnhance: boolean;
  enhanceBusy: ImageToolId | null;
  enhanceError: string | null;
  enhanceScale: UpscaleScale;
  setEnhanceScale: (scale: UpscaleScale) => void;
  develop: ImageDevelop | null;
  retryImageTool: () => void;
  removeBackground: () => Promise<void>;
  upscale: () => Promise<void>;
  magicLayer: () => Promise<void>;
  imageToolBusy: boolean;
  updateProp: (key: keyof InspectedProperties, value: unknown, fabricKey?: string) => void;
  updateSelected: (patch: Partial<FabricObject>) => void;
  groupSelected: () => void;
  ungroupSelected: () => void;
  copyStyle: () => void;
  pasteStyle: () => void;
  setMask: (kind: MaskKind) => void;
  setGradient: (from: string, to: string) => void;
  clearGradient: () => void;
  toggleTextStyle: (kind: "bold" | "italic" | "underline") => void;
  applyTextList: (kind: ListKind) => void;
  applyTextRefactor: (kind: TextRefactorKind) => void;
  updateCornerRadius: (radius: number) => void;
  toggleShadow: (enable: boolean) => void;
  updateShadowProp: (
    key: "shadowColor" | "shadowBlur" | "shadowOffsetX" | "shadowOffsetY",
    val: unknown,
  ) => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  bringForward: () => void;
  sendBackward: () => void;
  toggleLock: () => void;
  setWidth: (val: number) => void;
  setHeight: (val: number) => void;
  noteStyleEdit: () => void;
  applyStyleToSlides: (ids: number[] | null) => void;
  applyStyleToCarousel: () => void;
  assignFillSlot: (slot: string) => void;
  alignSelection: (mode: ObjectAlign) => void;
  changeFont: (family: string, offer: boolean) => void;
};

const InspectorContext = createContext<InspectorApi | null>(null);

export function InspectorProvider({
  value,
  children,
}: {
  value: InspectorApi;
  children: React.ReactNode;
}) {
  return <InspectorContext.Provider value={value}>{children}</InspectorContext.Provider>;
}

export function useInspector(): InspectorApi {
  const value = useContext(InspectorContext);
  if (!value) throw new Error("useInspector must be used inside the right sidebar");
  return value;
}

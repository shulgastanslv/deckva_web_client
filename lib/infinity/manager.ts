import {
  ActiveSelection,
  Canvas,
  Ellipse,
  FabricImage,
  FabricObject,
  Line,
  PencilBrush,
  Point,
  Polygon,
  Rect,
  Textbox,
  Triangle,
  config as fabricConfig,
  type TPointerEventInfo,
} from "fabric";

import {
  snapBoundsToGuides,
  type AlignGuide,
} from "@/lib/infinity/align-guides";
import { HistoryStack } from "@/lib/infinity/history";
import { canvasGroupId, canvasObjectId } from "@/lib/keys";
import {
  frameIdOf,
  matchingObjectsAcrossSlides,
  shouldCopyTextAcrossSlides,
  slideRoleKey,
  type SlideObjectMeta,
} from "@/lib/infinity/apply-across-slides";
import {
  applyFrameChrome,
  hydrateFrameChrome,
  isInfinityFrame,
} from "@/lib/infinity/frame-chrome";
import {
  applyFrameBackground,
  clearFrameBackgroundImage,
  type FrameBgMeta,
} from "@/lib/infinity/frame-bg";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import { translateFrameChildren } from "@/lib/infinity/frame-move";
import {
  collapseSelectionToFrames,
  expandSelectionMembers,
  framesInSelection,
  objectGroupId,
} from "@/lib/infinity/frame-selection";
import {
  applyLineControls,
  hydrateLineControls,
} from "@/lib/infinity/line-controls";
import {
  applyObjectLock,
  hydrateObjectLocks,
  isObjectLocked,
} from "@/lib/infinity/object-lock";
import {
  createAudioFabricObject,
  createVideoFabricImage,
  downloadActiveMedia,
  isMediaMuted,
  isMediaObject,
  isMediaPlaying,
  playActiveAudio as playMediaAudio,
  setMediaMuted,
  startVideoRenderLoop,
  syncAudioPlayerChrome,
  toggleMediaPlayback,
  type MediaMeta,
} from "@/lib/infinity/media-objects";
import { remeasureTextObjects } from "@/lib/infinity/remeasure-text";
import {
  documentFromCanvas,
  loadDocumentOntoCanvas,
} from "@/lib/infinity/serialize";
import {
  clearViewportCull,
  cullOffscreenObjects,
  isObjectInViewportForMath,
} from "@/lib/infinity/viewport-cull";
import { type ImageFxState } from "@/lib/infinity/image-fx";
import {
  applyObjectFx,
  readObjectFx,
  supportsObjectFx,
  type ObjectFxState,
} from "@/lib/infinity/object-fx";
import { mapLayerToCanvas } from "@/lib/tools/layer-map";
import {
  DEFAULT_BRUSH,
  DEFAULT_ZOOM,
  FRAME_H,
  FRAME_W,
  isShapeTool,
  type GenerationHistoryItem,
  type InfinityBrush,
  type InfinityDocument,
  type InfinitySelectionKind,
  type InfinityTool,
  type InfinityViewport,
} from "@/lib/infinity/types";

type ChangeListener = (doc: InfinityDocument) => void;
type ViewportListener = (viewport: InfinityViewport) => void;
type ToolListener = (tool: InfinityTool) => void;
type SelectionListener = (kind: InfinitySelectionKind) => void;

export type InfinityContextMenuPayload = {
  clientX: number;
  clientY: number;
  /** `canvas` = empty board; otherwise at least one object is selected. */
  target: "canvas" | "object";
};

type ContextMenuListener = (payload: InfinityContextMenuPayload) => void;
export type ApplyAcrossSlidesOfferPayload = { role: string };

type ApplyOfferListener = (
  payload: ApplyAcrossSlidesOfferPayload | null,
) => void;

const MIN_ZOOM = 0.05;
const MAX_ZOOM = 4;
const SELECTION_BLUE = "#0D99FF";

type InfinityMeta = FabricObject & {
  infinityKind?: string;
  name?: string;
  infinityObjectId?: string;
  infinityFrameId?: string;
  infinityLayerRole?: string;
  infinityTargetWidth?: number;
  infinityTargetHeight?: number;
  infinityFitMode?: string;
  infinityImageFx?: unknown;
  infinityLocked?: boolean;
  infinityMediaKind?: string;
  infinityFrameBgSrc?: string;
  infinityGroupId?: string;
  infinityGenerationId?: string;
};

type FrameDragState = {
  frameId: string;
  lastLeft: number;
  lastTop: number;
};

function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

function applySelectionChrome() {
  FabricObject.customProperties = [
    ...new Set([
      ...FabricObject.customProperties,
      "infinityKind",
      "infinityLocked",
      "infinityObjectId",
      "infinityFrameId",
      "infinityTargetWidth",
      "infinityTargetHeight",
      "infinityFitMode",
      "infinitySkeleton",
      "infinityLayerRole",
      "infinityFrameBgSrc",
      "infinityFrameBgColor",
      "infinityImageFx",
      "infinityMediaSrc",
      "infinityMediaKind",
      "infinityGroupId",
      "infinityGenerationId",
    ]),
  ];
  FabricObject.ownDefaults = {
    ...FabricObject.ownDefaults,
    borderColor: SELECTION_BLUE,
    cornerColor: "#ffffff",
    cornerStrokeColor: SELECTION_BLUE,
    cornerStyle: "rect",
    transparentCorners: false,
    borderOpacityWhenMoving: 0.55,
    borderScaleFactor: 1.5,
    cornerSize: 8,
    objectCaching: true,
  };
}

function starPoints(
  cx: number,
  cy: number,
  spikes: number,
  outer: number,
  inner: number,
) {
  const points: { x: number; y: number }[] = [];
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i += 1) {
    points.push({
      x: cx + Math.cos(rot) * outer,
      y: cy + Math.sin(rot) * outer,
    });
    rot += step;
    points.push({
      x: cx + Math.cos(rot) * inner,
      y: cy + Math.sin(rot) * inner,
    });
    rot += step;
  }
  return points;
}

export class InfinityManager {
  readonly canvas: Canvas;
  private readonly history = new HistoryStack<InfinityDocument>(20);
  private tool: InfinityTool = "select";
  private brush: InfinityBrush = { ...DEFAULT_BRUSH };
  private viewport: InfinityViewport = {
    zoom: DEFAULT_ZOOM,
    panX: 0,
    panY: 0,
  };
  private generationHistory: GenerationHistoryItem[] = [];
  private silent = false;
  private disposed = false;
  /** Bumps on each loadDocument / dispose so in-flight image loads don't render into a dead canvas. */
  private loadEpoch = 0;
  private spacePan = false;
  private shiftPan = false;
  private panning = false;
  private lastPan: { x: number; y: number } | null = null;
  private panListenersBound = false;
  private viewportEmitRaf: number | null = null;
  private wheelZoomRaf: number | null = null;
  private wheelZoomAccum = 1;
  private wheelZoomPoint: { x: number; y: number } | null = null;
  private commitTimer: ReturnType<typeof setTimeout> | null = null;
  private changeListeners = new Set<ChangeListener>();
  private viewportListeners = new Set<ViewportListener>();
  private toolListeners = new Set<ToolListener>();
  private selectionListeners = new Set<SelectionListener>();
  private contextMenuListeners = new Set<ContextMenuListener>();
  private applyOfferListeners = new Set<ApplyOfferListener>();
  private clipboard: FabricObject[] = [];
  private alignGuides: AlignGuide[] = [];
  private frameDrag: FrameDragState | null = null;
  private frameDrags = new Map<string, { lastLeft: number; lastTop: number }>();
  private normalizingSelection = false;
  private stopVideoLoop: (() => void) | null = null;

  constructor(element: HTMLCanvasElement) {
    applySelectionChrome();
    // Cap DPR — multi-slide 1080×1350 boards choke at 2×/3× retina.
    fabricConfig.configure({
      devicePixelRatio: Math.min(
        typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
        1.5,
      ),
    });

    this.canvas = new Canvas(element, {
      width: element.clientWidth || 800,
      height: element.clientHeight || 600,
      backgroundColor: "transparent",
      selection: true,
      selectionColor: "rgba(13,153,255,0.12)",
      selectionBorderColor: SELECTION_BLUE,
      selectionLineWidth: 1,
      preserveObjectStacking: true,
      fireRightClick: true,
      stopContextMenu: true,
      enableRetinaScaling: true,
      imageSmoothingEnabled: true,
      renderOnAddRemove: true,
      skipOffscreen: true,
    });

    const brush = new PencilBrush(this.canvas);
    brush.color = this.brush.color;
    brush.width = this.brush.width;
    this.canvas.freeDrawingBrush = brush;

    this.bindEvents();
    this.applyViewport();
    this.syncInteraction();
    this.history.reset(this.snapshot());
    this.stopVideoLoop = startVideoRenderLoop(this.canvas, () => !this.disposed);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopVideoLoop?.();
    this.stopVideoLoop = null;
    this.loadEpoch += 1;
    if (this.viewportEmitRaf != null && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.viewportEmitRaf);
      this.viewportEmitRaf = null;
    }
    if (this.wheelZoomRaf != null && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.wheelZoomRaf);
      this.wheelZoomRaf = null;
    }
    if (this.commitTimer != null) {
      clearTimeout(this.commitTimer);
      this.commitTimer = null;
    }
    this.endPan();
    const el = this.canvas.upperCanvasEl;
    el.removeEventListener("auxclick", this.preventAuxClick);
    el.removeEventListener("contextmenu", this.preventContextMenu);
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keyup", this.onKeyUp);
      window.removeEventListener("blur", this.onWindowBlur);
    }
    this.changeListeners.clear();
    this.viewportListeners.clear();
    this.toolListeners.clear();
    this.selectionListeners.clear();
    this.applyOfferListeners.clear();
    void this.canvas.dispose();
  }

  onChange(listener: ChangeListener) {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  onApplyAcrossSlidesOffer(listener: ApplyOfferListener) {
    this.applyOfferListeners.add(listener);
    return () => {
      this.applyOfferListeners.delete(listener);
    };
  }

  private emitApplyOffer(role: string | null) {
    const payload = role ? { role } : null;
    for (const listener of this.applyOfferListeners) listener(payload);
  }

  private findSlideFrame(frameId: string): FabricObject | null {
    return (
      this.canvas.getObjects().find((obj) => {
        if (!isInfinityFrame(obj)) return false;
        return (obj as InfinityMeta).infinityObjectId === frameId;
      }) ?? null
    );
  }

  canApplyActiveAcrossSlides(): boolean {
    const obj = this.canvas.getActiveObject();
    if (!obj || !slideRoleKey(obj)) return false;
    const frames = this.canvas.getObjects().filter(isInfinityFrame);
    if (frames.length < 2) return false;
    return matchingObjectsAcrossSlides(this.canvas.getObjects(), obj).length > 0;
  }

  private maybeOfferApplyAcrossSlides(target?: FabricObject | null) {
    if (this.silent || this.disposed) return;
    const obj = target ?? this.canvas.getActiveObject();
    const role = slideRoleKey(obj);
    if (!obj || !role) {
      this.emitApplyOffer(null);
      return;
    }
    const frames = this.canvas.getObjects().filter(isInfinityFrame);
    if (frames.length < 2) {
      this.emitApplyOffer(null);
      return;
    }
    const siblings = matchingObjectsAcrossSlides(this.canvas.getObjects(), obj);
    this.emitApplyOffer(siblings.length > 0 ? role : null);
  }

  /** Copy the active slide object (style / shared text) onto matching objects on other frames. */
  async applyActiveAcrossSlides(): Promise<number> {
    const obj = this.canvas.getActiveObject() as SlideObjectMeta | null;
    const role = slideRoleKey(obj);
    if (!obj || !role) return 0;
    const siblings = matchingObjectsAcrossSlides(this.canvas.getObjects(), obj);
    if (siblings.length === 0) return 0;

    if (role === "frame" && isInfinityFrame(obj)) {
      const source = obj as FrameBgMeta;
      const bgJobs: Promise<void>[] = [];
      for (const frame of siblings) {
        const dest = frame as FrameBgMeta;
        dest.set({
          width: obj.width,
          height: obj.height,
          scaleX: 1,
          scaleY: 1,
          fill: obj.fill,
          stroke: obj.stroke,
          strokeWidth: obj.strokeWidth,
        });
        if (typeof source.infinityFrameBgColor === "string") {
          dest.infinityFrameBgColor = source.infinityFrameBgColor;
        }
        if (typeof source.infinityFrameBgSrc === "string" && source.infinityFrameBgSrc) {
          dest.infinityFrameBgSrc = source.infinityFrameBgSrc;
          const fx = (source as FrameBgMeta & { infinityImageFx?: unknown })
            .infinityImageFx;
          if (fx) {
            (dest as FrameBgMeta & { infinityImageFx?: unknown }).infinityImageFx =
              fx;
          }
          bgJobs.push(applyFrameBackground(dest));
        } else {
          clearFrameBackgroundImage(dest);
        }
      }
      if (bgJobs.length > 0) await Promise.all(bgJobs);
      hydrateFrameClipsOnCanvas(this.canvas);
      this.canvas.requestRenderAll();
      this.commit();
      this.emitApplyOffer(null);
      return siblings.length;
    }

    const sourceFrameId = frameIdOf(obj);
    if (!sourceFrameId) return 0;
    const sourceFrame = this.findSlideFrame(sourceFrameId);
    if (!sourceFrame) return 0;
    const relLeft = (obj.left ?? 0) - (sourceFrame.left ?? 0);
    const relTop = (obj.top ?? 0) - (sourceFrame.top ?? 0);
    const copyText = shouldCopyTextAcrossSlides(role);
    const isText =
      obj.type === "textbox" || obj.type === "i-text" || obj.type === "text";
    const sourceText = obj as SlideObjectMeta & {
      fontFamily?: string;
      fontWeight?: string | number;
      fontSize?: number;
      textAlign?: string;
      lineHeight?: number;
      charSpacing?: number;
      underline?: boolean;
      linethrough?: boolean;
      rx?: number;
      ry?: number;
    };
    const updated: FabricObject[] = [];

    for (const item of siblings) {
      const destFrameId = frameIdOf(item);
      if (!destFrameId) continue;
      const destFrame = this.findSlideFrame(destFrameId);
      if (!destFrame) continue;
      const dest = item as SlideObjectMeta;
      const patch: Record<string, unknown> = {
        left: (destFrame.left ?? 0) + relLeft,
        top: (destFrame.top ?? 0) + relTop,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        angle: obj.angle,
        opacity: obj.opacity,
        fill: obj.fill,
        stroke: obj.stroke,
        strokeWidth: obj.strokeWidth,
      };
      if (typeof obj.width === "number") patch.width = obj.width;
      if (typeof obj.height === "number") patch.height = obj.height;
      if (typeof sourceText.rx === "number") patch.rx = sourceText.rx;
      if (typeof sourceText.ry === "number") patch.ry = sourceText.ry;
      if (isText) {
        if (sourceText.fontFamily != null) patch.fontFamily = sourceText.fontFamily;
        if (sourceText.fontWeight != null) patch.fontWeight = sourceText.fontWeight;
        if (sourceText.fontSize != null) patch.fontSize = sourceText.fontSize;
        if (sourceText.textAlign != null) patch.textAlign = sourceText.textAlign;
        if (sourceText.lineHeight != null) patch.lineHeight = sourceText.lineHeight;
        if (sourceText.charSpacing != null) {
          patch.charSpacing = sourceText.charSpacing;
        }
        if (sourceText.underline != null) patch.underline = sourceText.underline;
        if (sourceText.linethrough != null) {
          patch.linethrough = sourceText.linethrough;
        }
        if (copyText && typeof obj.text === "string") patch.text = obj.text;
      }
      dest.set(patch);
      dest.setCoords();
      updated.push(dest);
    }

    if (updated.length > 0) {
      remeasureTextObjects(
        updated.filter(
          (item) =>
            item.type === "textbox" ||
            item.type === "i-text" ||
            item.type === "text",
        ),
      );
    }
    hydrateFrameClipsOnCanvas(this.canvas);
    this.canvas.requestRenderAll();
    this.commit();
    this.emitApplyOffer(null);
    return updated.length;
  }

  onViewport(listener: ViewportListener) {
    this.viewportListeners.add(listener);
    return () => {
      this.viewportListeners.delete(listener);
    };
  }

  onTool(listener: ToolListener) {
    this.toolListeners.add(listener);
    return () => this.toolListeners.delete(listener);
  }

  onSelection(listener: SelectionListener) {
    this.selectionListeners.add(listener);
    listener(this.getSelectionKind());
    return () => this.selectionListeners.delete(listener);
  }

  getTool() {
    return this.tool;
  }

  getBrush() {
    return { ...this.brush };
  }

  setBrush(partial: Partial<InfinityBrush>) {
    this.brush = { ...this.brush, ...partial };
    const brush = this.canvas.freeDrawingBrush;
    if (brush) {
      brush.color = this.brush.color;
      brush.width = this.brush.width;
    }
  }

  setTool(tool: InfinityTool) {
    if (this.tool === tool) return;
    this.tool = tool;
    if (tool !== "select" && tool !== "hand") {
      this.canvas.discardActiveObject();
      this.emitSelection();
    }
    this.syncInteraction();
    this.canvas.requestRenderAll();
    for (const listener of this.toolListeners) listener(tool);
  }

  getViewport() {
    return { ...this.viewport };
  }

  getSelectionKind(): InfinitySelectionKind {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return "none";
    if (active.length > 1) return "multi";
    const obj = active[0] as InfinityMeta;
    if (isInfinityFrame(obj)) return "frame";
    const media = obj as MediaMeta;
    if (media.infinityMediaKind === "video" || media.infinityKind === "video") {
      return "video";
    }
    if (media.infinityMediaKind === "audio" || media.infinityKind === "audio") {
      return "audio";
    }
    if (obj.type === "textbox" || obj.type === "i-text" || obj.type === "text") {
      return "text";
    }
    if (obj.type === "image") return "image";
    if (obj.type === "path") return "path";
    return "shape";
  }

  getActiveObject() {
    return this.canvas.getActiveObject() ?? null;
  }

  /** Stable id for publishing the current selection. */
  ensureSelectionObjectId(): string | null {
    const obj = this.canvas.getActiveObject() as InfinityMeta | null;
    if (!obj) return null;
    const current =
      typeof obj.infinityObjectId === "string" ? obj.infinityObjectId.trim() : "";
    if (current) return current;
    const id = canvasObjectId();
    obj.infinityObjectId = id;
    this.scheduleCommit();
    return id;
  }

  getActiveObjects() {
    return this.canvas.getActiveObjects();
  }

  ensureObjectId(obj: FabricObject | null): string | null {
    if (!obj) return null;
    const meta = obj as InfinityMeta;
    const current =
      typeof meta.infinityObjectId === "string"
        ? meta.infinityObjectId.trim()
        : "";
    if (current) return current;
    const id = canvasObjectId();
    meta.infinityObjectId = id;
    this.scheduleCommit();
    return id;
  }

  captureObjectDataUrl(
    obj: FabricObject | null,
    format: "png" | "jpeg" = "jpeg",
    quality = 0.86,
  ): string | null {
    if (!obj || typeof document === "undefined") return null;
    if (isInfinityFrame(obj)) {
      return this.captureSceneRectDataUrl(
        {
          left: obj.left ?? 0,
          top: obj.top ?? 0,
          width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
          height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
        },
        format,
        quality,
      );
    }
    clearViewportCull(this.canvas);
    try {
      return obj.toDataURL({
        format,
        quality,
        multiplier: 2,
        enableRetinaScaling: false,
      });
    } finally {
      this.cullViewport(false);
    }
  }

  getObjects() {
    return this.canvas.getObjects();
  }

  listCanvasImages(): Array<{
    index: number;
    name: string;
    previewUrl?: string;
    kind: "image" | "frame";
  }> {
    const items: Array<{
      index: number;
      name: string;
      previewUrl?: string;
      kind: "image" | "frame";
    }> = [];
    this.canvas.getObjects().forEach((obj, index) => {
      const meta = obj as InfinityMeta & { getSrc?: () => string };
      if (isMediaObject(obj)) return;
      if (obj.type === "image" || obj.type === "Image") {
        const previewUrl =
          typeof meta.getSrc === "function" ? meta.getSrc() : undefined;
        items.push({
          index,
          name:
            typeof meta.name === "string" && meta.name.trim()
              ? meta.name.trim()
              : `Image ${items.length + 1}`,
          previewUrl,
          kind: "image",
        });
        return;
      }
      if (
        isInfinityFrame(obj) &&
        typeof meta.infinityFrameBgSrc === "string" &&
        meta.infinityFrameBgSrc.trim()
      ) {
        items.push({
          index,
          name:
            typeof meta.name === "string" &&
            meta.name.trim() &&
            meta.name !== "frame"
              ? meta.name.trim()
              : `Slide ${items.length + 1}`,
          previewUrl: meta.infinityFrameBgSrc,
          kind: "frame",
        });
      }
    });
    return items;
  }

  clearSelection() {
    if (this.disposed) return;
    this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
    this.emitSelection();
  }

  selectObject(obj: FabricObject) {
    if (this.disposed) return;
    this.canvas.setActiveObject(obj);
    this.canvas.requestRenderAll();
    this.emitSelection();
  }

  selectAllFrames() {
    if (this.disposed) return;
    const frames = this.canvas.getObjects().filter((obj) => isInfinityFrame(obj));
    const targets =
      frames.length > 0
        ? frames
        : this.canvas.getObjects().filter((obj) => obj.selectable !== false);
    this.setActiveObjects(targets);
  }

  listSelectedFrameRects(): Array<{
    id: string;
    name: string;
    left: number;
    top: number;
    width: number;
    height: number;
  }> {
    const selected = new Set(framesInSelection(this.canvas.getActiveObjects()));
    if (selected.size === 0) return [];
    const frames: Array<{
      id: string;
      name: string;
      left: number;
      top: number;
      width: number;
      height: number;
    }> = [];
    for (const obj of this.canvas.getObjects()) {
      if (!isInfinityFrame(obj) || !selected.has(obj)) continue;
      const meta = obj as InfinityMeta;
      const id =
        typeof meta.infinityObjectId === "string" && meta.infinityObjectId
          ? meta.infinityObjectId
          : `frame_${frames.length + 1}`;
      const name =
        typeof meta.name === "string" && meta.name && meta.name !== "frame"
          ? meta.name
          : id;
      frames.push({
        id,
        name,
        left: obj.left ?? 0,
        top: obj.top ?? 0,
        width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
        height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
      });
    }
    return frames;
  }

  groupSelection() {
    const active = this.canvas.getActiveObjects();
    if (active.length < 2) return;
    const members = expandSelectionMembers(active, this.canvas.getObjects());
    const groupId = canvasGroupId();
    for (const obj of members) {
      (obj as InfinityMeta).infinityGroupId = groupId;
    }
    this.setActiveObjects(collapseSelectionToFrames(members));
    this.commit();
  }

  ungroupSelection() {
    const active = this.canvas.getActiveObjects();
    const groupIds = new Set(
      active.map((obj) => objectGroupId(obj)).filter((id): id is string => Boolean(id)),
    );
    if (groupIds.size === 0) return;
    for (const obj of this.canvas.getObjects()) {
      const id = objectGroupId(obj);
      if (id && groupIds.has(id)) {
        delete (obj as InfinityMeta).infinityGroupId;
      }
    }
    this.canvas.requestRenderAll();
    this.commit();
    this.emitSelection();
  }

  selectionIsGrouped() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return false;
    const ids = active.map((obj) => objectGroupId(obj));
    return ids.every((id) => Boolean(id)) && new Set(ids).size === 1;
  }

  private setActiveObjects(objects: FabricObject[]) {
    if (objects.length === 0) {
      this.canvas.discardActiveObject();
    } else if (objects.length === 1) {
      this.canvas.setActiveObject(objects[0]!);
    } else {
      this.canvas.setActiveObject(new ActiveSelection(objects, { canvas: this.canvas }));
    }
    this.canvas.requestRenderAll();
    this.emitSelection();
  }

  private normalizeCurrentSelection() {
    if (this.normalizingSelection || this.disposed) return;
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;

    let next = collapseSelectionToFrames(active);
    const groupIds = new Set(
      next.map((obj) => objectGroupId(obj)).filter((id): id is string => Boolean(id)),
    );
    if (groupIds.size > 0) {
      const grouped = this.canvas.getObjects().filter((obj) => {
        const id = objectGroupId(obj);
        return Boolean(id && groupIds.has(id));
      });
      next = collapseSelectionToFrames([...new Set([...next, ...grouped])]);
    }

    if (
      next.length === active.length &&
      next.every((obj) => active.includes(obj))
    ) {
      return;
    }
    this.normalizingSelection = true;
    try {
      this.setActiveObjects(next);
    } finally {
      this.normalizingSelection = false;
    }
  }

  selectObjectAt(index: number) {
    const obj = this.canvas.getObjects()[index];
    if (!obj) return;
    this.selectObject(obj);
  }

  setGenerationHistory(items: GenerationHistoryItem[]) {
    this.generationHistory = [...items];
  }

  getGenerationHistory() {
    return [...this.generationHistory];
  }

  resize(width: number, height: number) {
    if (this.disposed) return;
    const nextW = Math.max(1, Math.round(width));
    const nextH = Math.max(1, Math.round(height));
    if (this.canvas.getWidth() === nextW && this.canvas.getHeight() === nextH) {
      return;
    }
    this.canvas.setDimensions({ width: nextW, height: nextH });
    this.cullViewport(false);
    this.canvas.requestRenderAll();
  }

  async loadDocument(doc: InfinityDocument) {
    if (this.disposed) return;
    const epoch = ++this.loadEpoch;
    this.silent = true;
    try {
      this.generationHistory = [...(doc.generationHistory ?? [])];
      if (doc.viewport) {
        this.viewport = { ...doc.viewport };
        this.applyViewport();
      }
      await loadDocumentOntoCanvas(this.canvas, doc);
      if (this.disposed || epoch !== this.loadEpoch) return;
      hydrateLineControls(this.canvas.getObjects());
      hydrateFrameChrome(this.canvas.getObjects());
      hydrateObjectLocks(this.canvas.getObjects());
      this.history.reset(this.snapshot());
      this.emitSelection();
    } finally {
      if (epoch === this.loadEpoch) this.silent = false;
    }
  }

  snapshot(): InfinityDocument {
    // Cull flags must not persist into history / disk.
    clearViewportCull(this.canvas);
    const doc = documentFromCanvas(
      this.canvas,
      this.viewport,
      this.generationHistory,
    );
    this.cullViewport(false);
    return doc;
  }

  commit() {
    if (this.silent || this.disposed) return;
    if (this.commitTimer != null) {
      clearTimeout(this.commitTimer);
      this.commitTimer = null;
    }
    const doc = this.snapshot();
    this.history.push(doc);
    for (const listener of this.changeListeners) listener(doc);
  }

  /** Debounce full toJSON while dragging color / font sliders. */
  private scheduleCommit(delayMs = 120) {
    if (this.silent || this.disposed) return;
    if (this.commitTimer != null) clearTimeout(this.commitTimer);
    this.commitTimer = setTimeout(() => {
      this.commitTimer = null;
      this.commit();
    }, delayMs);
  }

  async runSilent(fn: () => void | Promise<void>) {
    this.silent = true;
    try {
      await fn();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  undo() {
    const prev = this.history.undo();
    if (!prev) return;
    void this.restore(prev);
  }

  redo() {
    const next = this.history.redo();
    if (!next) return;
    void this.restore(next);
  }

  canUndo() {
    return this.history.canUndo;
  }

  canRedo() {
    return this.history.canRedo;
  }

  listLocalHistory() {
    return this.history.list();
  }

  restoreLocalHistory(index: number) {
    const next = this.history.jumpTo(index);
    if (!next) return false;
    void this.restore(next);
    return true;
  }

  setZoom(zoom: number, center?: { x: number; y: number }) {
    const next = clampZoom(zoom);
    const point = center ?? {
      x: (this.canvas.width ?? 0) / 2,
      y: (this.canvas.height ?? 0) / 2,
    };
    this.canvas.zoomToPoint(new Point(point.x, point.y), next);
    this.syncViewportFromCanvas();
    this.scheduleViewportEmit();
  }

  zoomBy(factor: number, center?: { x: number; y: number }) {
    this.setZoom(this.viewport.zoom * factor, center);
  }

  zoomToFit(padding = 64) {
    const objects = this.canvas.getObjects();
    const canvasW = this.canvas.getWidth() || 1;
    const canvasH = this.canvas.getHeight() || 1;

    if (objects.length === 0) {
      this.viewport = { zoom: DEFAULT_ZOOM, panX: 0, panY: 0 };
      this.applyViewport();
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const obj of objects) {
      const bound = obj.getBoundingRect();
      minX = Math.min(minX, bound.left);
      minY = Math.min(minY, bound.top);
      maxX = Math.max(maxX, bound.left + bound.width);
      maxY = Math.max(maxY, bound.top + bound.height);
    }

    const worldW = Math.max(1, maxX - minX);
    const worldH = Math.max(1, maxY - minY);
    const zoom = clampZoom(
      Math.min(
        (canvasW - padding * 2) / worldW,
        (canvasH - padding * 2) / worldH,
      ),
    );
    const panX = (canvasW - worldW * zoom) / 2 - minX * zoom;
    const panY = (canvasH - worldH * zoom) / 2 - minY * zoom;
    this.viewport = { zoom, panX, panY };
    this.applyViewport();
  }

  async duplicateSelection() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;

    this.silent = true;
    try {
      this.canvas.discardActiveObject();
      const clones = [];
      for (const obj of active) {
        const cloned = await obj.clone();
        cloned.set({
          left: (cloned.left ?? 0) + 24,
          top: (cloned.top ?? 0) + 24,
          evented: true,
        });
        this.canvas.add(cloned);
        clones.push(cloned);
      }
      if (clones.length === 1) {
        this.canvas.setActiveObject(clones[0]!);
      } else if (clones.length > 1) {
        const selection = new ActiveSelection(clones, { canvas: this.canvas });
        this.canvas.setActiveObject(selection);
      }
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  async copySelection() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    const clones: FabricObject[] = [];
    for (const obj of active) {
      clones.push(await obj.clone());
    }
    this.clipboard = clones;
  }

  async cutSelection() {
    await this.copySelection();
    this.deleteSelection();
  }

  async pasteClipboard(offset = 24) {
    if (this.clipboard.length === 0) return;
    this.silent = true;
    try {
      this.canvas.discardActiveObject();
      const placed: FabricObject[] = [];
      for (const obj of this.clipboard) {
        const cloned = await obj.clone();
        cloned.set({
          left: (cloned.left ?? 0) + offset,
          top: (cloned.top ?? 0) + offset,
          evented: true,
          selectable: true,
        });
        this.canvas.add(cloned);
        placed.push(cloned);
      }
      // Refresh clipboard so repeated paste keeps stepping.
      this.clipboard = [];
      for (const obj of placed) {
        this.clipboard.push(await obj.clone());
      }
      if (placed.length === 1) {
        this.canvas.setActiveObject(placed[0]!);
      } else if (placed.length > 1) {
        const selection = new ActiveSelection(placed, { canvas: this.canvas });
        this.canvas.setActiveObject(selection);
      }
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  hasClipboard() {
    return this.clipboard.length > 0;
  }

  bringSelectionForward() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    for (const obj of active) this.canvas.bringObjectForward(obj);
    this.canvas.requestRenderAll();
    this.commit();
  }

  sendSelectionBackward() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    for (const obj of active) this.canvas.sendObjectBackwards(obj);
    this.canvas.requestRenderAll();
    this.commit();
  }

  bringSelectionToFront() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    for (const obj of active) this.canvas.bringObjectToFront(obj);
    this.canvas.requestRenderAll();
    this.commit();
  }

  sendSelectionToBack() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    for (const obj of active) this.canvas.sendObjectToBack(obj);
    this.canvas.requestRenderAll();
    this.commit();
  }

  toggleSelectionVisibility(): boolean | null {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return null;
    const next = !active.every((obj) => obj.visible !== false);
    for (const obj of active) obj.set("visible", next);
    this.canvas.requestRenderAll();
    this.commit();
    this.emitSelection();
    return next;
  }

  isSelectionVisible() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return true;
    return active.every((obj) => obj.visible !== false);
  }

  onContextMenu(listener: ContextMenuListener) {
    this.contextMenuListeners.add(listener);
    return () => {
      this.contextMenuListeners.delete(listener);
    };
  }

  panBy(dx: number, dy: number) {
    this.canvas.relativePan(new Point(dx, dy));
    this.syncViewportFromCanvas();
    // Keep cull in sync while panning so newly visible frames appear.
    this.cullViewport(true);
    // During drag-pan keep React out of the loop — flush on pointer up.
    if (!this.panning) this.scheduleViewportEmit();
  }

  async addImageFromUrl(url: string, left = 0, top = 0) {
    this.silent = true;
    try {
      const img = await FabricImage.fromURL(url, { crossOrigin: "anonymous" });
      img.set({ left, top, selectable: true });
      this.canvas.add(img);
      this.canvas.setActiveObject(img);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  async addVideoFromUrl(url: string, left = 0, top = 0) {
    this.silent = true;
    try {
      const img = await createVideoFabricImage(url, left, top);
      this.canvas.add(img);
      this.canvas.setActiveObject(img);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  async addAudioFromUrl(url: string, left = 0, top = 0, label?: string) {
    this.silent = true;
    try {
      const obj = await createAudioFabricObject(url, left, top, label);
      this.canvas.add(obj);
      this.canvas.setActiveObject(obj);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  playActiveAudio(): boolean {
    return playMediaAudio(this.canvas.getActiveObject());
  }

  toggleActiveMediaPlayback(): boolean {
    const obj = this.canvas.getActiveObject();
    const ok = toggleMediaPlayback(obj);
    if (ok) {
      if (obj) syncAudioPlayerChrome(obj);
      this.canvas.requestRenderAll();
    }
    return ok;
  }

  isActiveMediaPlaying(): boolean {
    return isMediaPlaying(this.canvas.getActiveObject());
  }

  isActiveMediaMuted(): boolean {
    return isMediaMuted(this.canvas.getActiveObject());
  }

  setActiveMediaMuted(muted: boolean): boolean {
    const ok = setMediaMuted(this.canvas.getActiveObject(), muted);
    if (ok) this.canvas.requestRenderAll();
    return ok;
  }

  downloadActiveMedia(): boolean {
    return downloadActiveMedia(this.canvas.getActiveObject());
  }

  getActiveMediaLabel(): string | null {
    const obj = this.canvas.getActiveObject() as MediaMeta | null;
    if (!obj || (obj.infinityMediaKind !== "audio" && obj.infinityMediaKind !== "video")) {
      return null;
    }
    const name = typeof obj.name === "string" ? obj.name.trim() : "";
    return name || (obj.infinityMediaKind === "audio" ? "Audio" : "Video");
  }

  /** Rasterize the active image object (for tools upload). */
  captureActiveImageDataUrl(): string | null {
    if (typeof document === "undefined") return null;
    const obj = this.canvas.getActiveObject();
    if (!obj || (obj.type !== "image" && obj.type !== "Image")) return null;
    return obj.toDataURL({
      format: "png",
      multiplier: 1,
      enableRetinaScaling: false,
    });
  }

  /**
   * Swap the active image pixels while keeping on-canvas size / position / frame link.
   */
  getActiveImageFx(): ImageFxState | null {
    return this.getActiveObjectFx();
  }

  getActiveObjectFx(): ObjectFxState | null {
    const obj = this.canvas.getActiveObject();
    if (!supportsObjectFx(obj)) return null;
    return readObjectFx(obj);
  }

  async setActiveImageFx(partial: Partial<ImageFxState>): Promise<boolean> {
    return this.setActiveObjectFx(partial);
  }

  async setActiveObjectFx(partial: Partial<ObjectFxState>): Promise<boolean> {
    const obj = this.canvas.getActiveObject();
    if (!supportsObjectFx(obj)) return false;
    this.silent = true;
    try {
      await applyObjectFx(obj, partial);
      this.canvas.requestRenderAll();
    } finally {
      this.silent = false;
    }
    this.scheduleCommit();
    this.maybeOfferApplyAcrossSlides(obj);
    return true;
  }

  async replaceActiveImageFromUrl(
    url: string,
    options?: { fit?: "stretch" | "cover" },
  ): Promise<boolean> {
    const obj = this.canvas.getActiveObject() as InfinityMeta | null;
    if (!obj || (obj.type !== "image" && obj.type !== "Image")) return false;
    if (isMediaObject(obj)) return false;
    if (isObjectLocked(obj)) return false;

    const left = obj.left ?? 0;
    const top = obj.top ?? 0;
    const displayW = Math.max(1, (obj.width ?? 1) * (obj.scaleX ?? 1));
    const displayH = Math.max(1, (obj.height ?? 1) * (obj.scaleY ?? 1));
    const index = this.canvas.getObjects().indexOf(obj);
    const frameId = obj.infinityFrameId;
    const objectId = obj.infinityObjectId;
    const name = obj.name;
    const angle = obj.angle ?? 0;
    const opacity = obj.opacity ?? 1;
    const flipX = Boolean(obj.flipX);
    const flipY = Boolean(obj.flipY);
    const originX = obj.originX;
    const originY = obj.originY;
    const visible = obj.visible !== false;
    const layerRole = obj.infinityLayerRole;
    const targetW = obj.infinityTargetWidth;
    const targetH = obj.infinityTargetHeight;
    const fitMode = obj.infinityFitMode;
    const fx = readObjectFx(obj);
    const clipPath = obj.clipPath;
    const fit = options?.fit ?? "cover";

    this.silent = true;
    try {
      const img = await FabricImage.fromURL(url, { crossOrigin: "anonymous" });
      const nativeW = Math.max(1, img.width ?? 1);
      const nativeH = Math.max(1, img.height ?? 1);
      if (fit === "cover") {
        const scale = Math.max(displayW / nativeW, displayH / nativeH);
        const cropW = displayW / scale;
        const cropH = displayH / scale;
        img.set({
          left,
          top,
          angle,
          opacity,
          flipX,
          flipY,
          originX,
          originY,
          visible,
          scaleX: scale,
          scaleY: scale,
          width: cropW,
          height: cropH,
          cropX: Math.max(0, (nativeW - cropW) / 2),
          cropY: Math.max(0, (nativeH - cropH) / 2),
          selectable: true,
          name,
        });
      } else {
        img.set({
          left,
          top,
          angle,
          opacity,
          flipX,
          flipY,
          originX,
          originY,
          visible,
          scaleX: displayW / nativeW,
          scaleY: displayH / nativeH,
          selectable: true,
          name,
        });
      }
      const meta = img as InfinityMeta;
      if (typeof frameId === "string" && frameId) meta.infinityFrameId = frameId;
      if (typeof objectId === "string" && objectId) {
        meta.infinityObjectId = objectId;
      }
      if (typeof layerRole === "string" && layerRole) {
        meta.infinityLayerRole = layerRole;
      }
      if (typeof targetW === "number") meta.infinityTargetWidth = targetW;
      if (typeof targetH === "number") meta.infinityTargetHeight = targetH;
      else {
        meta.infinityTargetWidth = displayW;
        meta.infinityTargetHeight = displayH;
      }
      if (typeof fitMode === "string" && fitMode) meta.infinityFitMode = fitMode;
      else meta.infinityFitMode = fit === "cover" ? "cover" : "contain";
      if (clipPath) img.clipPath = clipPath;

      this.canvas.remove(obj);
      if (index >= 0) this.canvas.insertAt(index, img);
      else this.canvas.add(img);
      await applyObjectFx(img, fx);
      this.canvas.setActiveObject(img);
      hydrateFrameClipsOnCanvas(this.canvas);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
    this.maybeOfferApplyAcrossSlides(this.canvas.getActiveObject());
    return true;
  }

  /**
   * Replace the active image with magic-layer cutouts, mapped into its bounds.
   */
  async replaceActiveImageWithLayers(input: {
    sourceWidth: number;
    sourceHeight: number;
    layers: Array<{
      name: string;
      left: number;
      top: number;
      width: number;
      height: number;
      dataUrl: string;
    }>;
  }): Promise<boolean> {
    const obj = this.canvas.getActiveObject() as InfinityMeta | null;
    if (!obj || (obj.type !== "image" && obj.type !== "Image")) return false;
    if (input.layers.length === 0) return false;

    const target = {
      left: obj.left ?? 0,
      top: obj.top ?? 0,
      width: Math.max(1, (obj.width ?? 1) * (obj.scaleX ?? 1)),
      height: Math.max(1, (obj.height ?? 1) * (obj.scaleY ?? 1)),
    };
    const index = this.canvas.getObjects().indexOf(obj);
    const frameId = obj.infinityFrameId;

    this.silent = true;
    try {
      const created: FabricImage[] = [];
      for (const layer of input.layers) {
        const box = mapLayerToCanvas(
          {
            left: layer.left,
            top: layer.top,
            width: layer.width,
            height: layer.height,
          },
          {
            width: input.sourceWidth,
            height: input.sourceHeight,
          },
          target,
        );
        const img = await FabricImage.fromURL(layer.dataUrl, {
          crossOrigin: "anonymous",
        });
        const nativeW = Math.max(1, img.width ?? 1);
        const nativeH = Math.max(1, img.height ?? 1);
        img.set({
          left: box.left,
          top: box.top,
          scaleX: box.width / nativeW,
          scaleY: box.height / nativeH,
          selectable: true,
          name: layer.name,
        });
        const meta = img as InfinityMeta;
        if (typeof frameId === "string" && frameId) {
          meta.infinityFrameId = frameId;
        }
        created.push(img);
      }

      this.canvas.remove(obj);
      let insertAt = index >= 0 ? index : this.canvas.getObjects().length;
      for (const img of created) {
        this.canvas.insertAt(insertAt, img);
        insertAt += 1;
      }
      const last = created[created.length - 1];
      if (last) this.canvas.setActiveObject(last);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
    this.maybeOfferApplyAcrossSlides(this.canvas.getActiveObject());
    return true;
  }

  addFrame(left = 0, top = 0) {
    this.silent = true;
    try {
      const frame = new Rect({
        left,
        top,
        width: FRAME_W,
        height: FRAME_H,
        fill: "#ffffff",
        stroke: "#e5e5e5",
        strokeWidth: 1,
        rx: 0,
        ry: 0,
        selectable: true,
        name: "frame",
      });
      (frame as InfinityMeta).infinityKind = "frame";
      applyFrameChrome(frame);
      this.canvas.add(frame);
      this.canvas.setActiveObject(frame);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  addSection(left = 0, top = 0) {
    this.silent = true;
    try {
      const section = new Rect({
        left,
        top,
        width: FRAME_W * 2,
        height: FRAME_H,
        fill: "rgba(163,163,163,0.08)",
        stroke: "#d4d4d4",
        strokeWidth: 1,
        selectable: true,
        name: "section",
      });
      (section as InfinityMeta).infinityKind = "section";
      this.canvas.add(section);
      this.canvas.setActiveObject(section);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  addShape(tool: InfinityTool, left = 0, top = 0) {
    this.silent = true;
    try {
      const obj = this.createShape(tool, left, top);
      if (!obj) return;
      this.canvas.add(obj);
      this.canvas.setActiveObject(obj);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  addRect(left = 0, top = 0) {
    this.addShape("rect", left, top);
  }

  addText(left = 0, top = 0, text = "Text") {
    this.silent = true;
    try {
      const box = new Textbox(text, {
        left,
        top,
        width: 420,
        fontSize: 48,
        fill: "#171717",
        fontFamily: "Inter, sans-serif",
        selectable: true,
        editable: true,
      });
      this.canvas.add(box);
      this.canvas.setActiveObject(box);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  updateActiveText(partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    fontFamily?: string;
    fontWeight?: string | number;
    fontSize?: number;
    textAlign?: string;
    charSpacing?: number;
    lineHeight?: number;
    underline?: boolean;
    linethrough?: boolean;
  }) {
    const obj = this.canvas.getActiveObject();
    if (!obj || (obj.type !== "textbox" && obj.type !== "i-text" && obj.type !== "text")) {
      return;
    }
    obj.set(partial);
    remeasureTextObjects([obj]);
    this.canvas.requestRenderAll();
    this.scheduleCommit();
    this.maybeOfferApplyAcrossSlides(obj);
  }

  /** Apply text style to every text object on the canvas (all slides). */
  updateAllText(partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    fontFamily?: string;
    fontWeight?: string | number;
    fontSize?: number;
    textAlign?: string;
    charSpacing?: number;
    lineHeight?: number;
    underline?: boolean;
    linethrough?: boolean;
  }) {
    const texts = this.canvas.getObjects().filter(
      (obj) =>
        obj.type === "textbox" || obj.type === "i-text" || obj.type === "text",
    );
    if (texts.length === 0) return;
    for (const obj of texts) obj.set(partial);
    remeasureTextObjects(texts);
    this.canvas.requestRenderAll();
    this.scheduleCommit();
  }

  updateActiveFrameSize(width: number, height: number) {
    const obj = this.canvas.getActiveObject() as InfinityMeta | undefined;
    if (!isInfinityFrame(obj)) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    obj.set({ width: w, height: h, scaleX: 1, scaleY: 1 });
    obj.setCoords();
    hydrateFrameClipsOnCanvas(this.canvas);
    const frame = obj as FrameBgMeta;
    if (typeof frame.infinityFrameBgSrc === "string" && frame.infinityFrameBgSrc) {
      void applyFrameBackground(frame).then(() => {
        this.canvas.requestRenderAll();
        this.commit();
        this.maybeOfferApplyAcrossSlides(obj);
      });
      return;
    }
    this.canvas.requestRenderAll();
    this.commit();
    this.maybeOfferApplyAcrossSlides(obj);
  }

  updateActiveFrameStyle(partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  }) {
    const obj = this.canvas.getActiveObject() as InfinityMeta | undefined;
    if (!isInfinityFrame(obj)) return;
    const frame = obj as FrameBgMeta;
    if (typeof partial.fill === "string") {
      clearFrameBackgroundImage(frame);
      frame.infinityFrameBgColor = partial.fill;
      frame.set({
        fill: partial.fill,
        stroke: partial.stroke,
        strokeWidth: partial.strokeWidth,
      });
    } else {
      frame.set(partial);
    }
    this.canvas.requestRenderAll();
    this.scheduleCommit();
    this.maybeOfferApplyAcrossSlides(frame);
  }

  /** Apply frame fill/stroke to every slide frame. */
  updateAllFramesStyle(partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  }) {
    const frames = this.canvas
      .getObjects()
      .filter((obj) => isInfinityFrame(obj)) as FrameBgMeta[];
    if (frames.length === 0) return;
    for (const frame of frames) {
      if (typeof partial.fill === "string") {
        clearFrameBackgroundImage(frame);
        frame.infinityFrameBgColor = partial.fill;
        frame.set({
          fill: partial.fill,
          stroke: partial.stroke,
          strokeWidth: partial.strokeWidth,
        });
      } else {
        frame.set(partial);
      }
    }
    this.canvas.requestRenderAll();
    this.scheduleCommit();
  }

  /** Full-bleed photo fill on a frame (`infinityFrameBgSrc`). */
  async setFrameBackgroundImage(
    frame: FabricObject,
    src: string | null,
  ): Promise<boolean> {
    if (!isInfinityFrame(frame)) return false;
    const bg = frame as FrameBgMeta;
    if (!src || !src.trim()) {
      clearFrameBackgroundImage(bg);
      await applyObjectFx(bg, readObjectFx(bg));
      this.canvas.requestRenderAll();
      this.commit();
      this.maybeOfferApplyAcrossSlides(bg);
      return true;
    }
    if (typeof bg.infinityBaseFill === "string" && bg.infinityBaseFill.trim()) {
      bg.infinityFrameBgColor = bg.infinityBaseFill.trim();
    } else if (typeof bg.fill === "string" && bg.fill.trim()) {
      bg.infinityFrameBgColor = bg.fill.trim();
    } else if (!bg.infinityFrameBgColor) {
      bg.infinityFrameBgColor = "#ffffff";
    }
    bg.infinityFrameBgSrc = src.trim();
    await applyFrameBackground(bg);
    this.canvas.requestRenderAll();
    this.commit();
    this.maybeOfferApplyAcrossSlides(bg);
    return true;
  }

  /** Full-bleed photo fill on the active frame (`infinityFrameBgSrc`). */
  async setActiveFrameBackgroundImage(src: string | null): Promise<boolean> {
    const obj = this.canvas.getActiveObject();
    if (!obj) return false;
    return this.setFrameBackgroundImage(obj, src);
  }

  updateActiveObjectSize(width: number, height: number) {
    const obj = this.canvas.getActiveObject();
    if (!obj || isInfinityFrame(obj)) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (obj.type === "ellipse") {
      obj.set({ rx: w / 2, ry: h / 2, scaleX: 1, scaleY: 1 });
    } else if (obj.type === "line") {
      return;
    } else {
      obj.set({ width: w, height: h, scaleX: 1, scaleY: 1 });
    }
    obj.setCoords();
    this.canvas.requestRenderAll();
    this.commit();
    this.maybeOfferApplyAcrossSlides(obj);
  }

  updateActiveShapeStyle(partial: {
    fill?: string | null;
    stroke?: string | null;
    strokeWidth?: number;
    rx?: number;
    ry?: number;
  }) {
    const obj = this.canvas.getActiveObject();
    if (!obj) return;
    if (this.getSelectionKind() !== "shape") return;
    obj.set(partial);
    obj.setCoords();
    this.canvas.requestRenderAll();
    this.scheduleCommit();
    this.maybeOfferApplyAcrossSlides(obj);
  }

  exportActiveObject(filename = "object.png") {
    const dataUrl = this.captureSelectionDataUrl("png");
    if (!dataUrl) return;
    this.downloadDataUrl(dataUrl, filename);
  }

  exportCanvas(filename = "canvas.png") {
    if (typeof document === "undefined") return;
    const active = this.canvas.getActiveObject();
    if (active) {
      this.exportActiveObject(filename);
      return;
    }
    this.downloadDataUrl(
      this.canvas.toDataURL({
        format: "png",
        multiplier: 2,
        enableRetinaScaling: true,
      }),
      filename,
    );
  }

  /** Rasterize the current selection (frame region includes children). */
  captureSelectionDataUrl(
    format: "png" | "jpeg" = "png",
    quality = 0.92,
  ): string | null {
    if (typeof document === "undefined") return null;
    const obj = this.canvas.getActiveObject();
    if (!obj) return null;

    if (isInfinityFrame(obj)) {
      return this.captureSceneRectDataUrl(
        {
          left: obj.left ?? 0,
          top: obj.top ?? 0,
          width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
          height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
        },
        format,
        quality,
      );
    }

    clearViewportCull(this.canvas);
    try {
      return obj.toDataURL({
        format,
        quality,
        multiplier: 2,
        enableRetinaScaling: false,
      });
    } finally {
      this.cullViewport(false);
    }
  }

  listFrameRects(): Array<{
    id: string;
    name: string;
    left: number;
    top: number;
    width: number;
    height: number;
  }> {
    const frames: Array<{
      id: string;
      name: string;
      left: number;
      top: number;
      width: number;
      height: number;
    }> = [];
    for (const obj of this.canvas.getObjects()) {
      if (!isInfinityFrame(obj)) continue;
      const meta = obj as InfinityMeta;
      const id =
        typeof meta.infinityObjectId === "string" && meta.infinityObjectId
          ? meta.infinityObjectId
          : `frame_${frames.length + 1}`;
      const name =
        typeof meta.name === "string" && meta.name && meta.name !== "frame"
          ? meta.name
          : id;
      frames.push({
        id,
        name,
        left: obj.left ?? 0,
        top: obj.top ?? 0,
        width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
        height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
      });
    }
    return frames;
  }

  captureFrameDataUrl(
    rect: { left: number; top: number; width: number; height: number } | null,
    format: "png" | "jpeg" = "png",
    quality = 0.92,
  ): string | null {
    if (!rect) return null;
    return this.captureSceneRectDataUrl(rect, format, quality);
  }

  /**
   * Crop in scene coords. Fabric's toDataURL multiplies crop by current zoom,
   * so we force identity VPT; also un-cull so offscreen children paint.
   */
  private captureSceneRectDataUrl(
    rect: { left: number; top: number; width: number; height: number },
    format: "png" | "jpeg",
    quality: number,
  ): string | null {
    if (typeof document === "undefined" || !rect) return null;

    clearViewportCull(this.canvas);

    const canvas = this.canvas;
    const prevVpt = canvas.viewportTransform
      ? ([...canvas.viewportTransform] as [
          number,
          number,
          number,
          number,
          number,
          number,
        ])
      : ([1, 0, 0, 1, 0, 0] as [
          number,
          number,
          number,
          number,
          number,
          number,
        ]);
    const prevActive = canvas.getActiveObject();

    canvas.discardActiveObject();
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);

    try {
      return canvas.toDataURL({
        format,
        quality,
        multiplier: 2,
        enableRetinaScaling: false,
        left: rect.left,
        top: rect.top,
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
      });
    } finally {
      canvas.setViewportTransform(prevVpt);
      if (prevActive) {
        canvas.setActiveObject(prevActive);
      }
      this.cullViewport(false);
      canvas.requestRenderAll();
    }
  }

  downloadDataUrl(dataUrl: string, filename: string) {
    if (typeof document === "undefined") return;
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = filename;
    anchor.click();
  }

  isActiveObjectLocked() {
    return isObjectLocked(this.canvas.getActiveObject());
  }

  /** Pin/unpin selection — locks move, scale and rotate. */
  toggleActiveObjectLock(): boolean | null {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return null;
    const next = !active.every((obj) => isObjectLocked(obj));
    for (const obj of active) applyObjectLock(obj, next);
    this.canvas.requestRenderAll();
    this.commit();
    this.emitSelection();
    return next;
  }

  deleteSelection() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    const removing = expandSelectionMembers(active, this.canvas.getObjects());
    this.silent = true;
    try {
      this.canvas.discardActiveObject();
      for (const obj of removing) this.canvas.remove(obj);
      this.emitSelection();
    } finally {
      this.silent = false;
    }
    this.commit();
  }

  private createShape(tool: InfinityTool, left: number, top: number) {
    const stroke = "#171717";
    const fill = "#d4d4d4";
    switch (tool) {
      case "rect":
        return new Rect({
          left,
          top,
          width: 240,
          height: 240,
          fill,
          stroke: "transparent",
          strokeWidth: 0,
          rx: 0,
          ry: 0,
          selectable: true,
        });
      case "ellipse":
        return new Ellipse({
          left,
          top,
          rx: 120,
          ry: 120,
          fill,
          selectable: true,
        });
      case "line":
        return applyLineControls(
          new Line([left, top, left + 240, top + 240], {
            stroke,
            strokeWidth: 2,
            selectable: true,
          }),
          "line",
        );
      case "arrow":
        return applyLineControls(
          new Line([left, top, left + 240, top + 240], {
            stroke,
            strokeWidth: 2,
            selectable: true,
          }),
          "arrow",
        );
      case "polygon":
        return new Triangle({
          left,
          top,
          width: 220,
          height: 200,
          fill,
          selectable: true,
        });
      case "star":
        return new Polygon(starPoints(left + 110, top + 110, 5, 110, 48), {
          fill,
          selectable: true,
        });
      default:
        return null;
    }
  }

  private async restore(doc: InfinityDocument) {
    this.silent = true;
    try {
      this.generationHistory = [...(doc.generationHistory ?? [])];
      if (doc.viewport) {
        this.viewport = { ...doc.viewport };
        this.applyViewport();
      }
      await loadDocumentOntoCanvas(this.canvas, doc);
      hydrateLineControls(this.canvas.getObjects());
      hydrateFrameChrome(this.canvas.getObjects());
      hydrateObjectLocks(this.canvas.getObjects());
      this.emitSelection();
      for (const listener of this.changeListeners) listener(doc);
    } finally {
      this.silent = false;
    }
  }

  private applyViewport() {
    const vpt = this.canvas.viewportTransform;
    if (!vpt) return;
    vpt[0] = this.viewport.zoom;
    vpt[3] = this.viewport.zoom;
    vpt[4] = this.viewport.panX;
    vpt[5] = this.viewport.panY;
    this.canvas.setViewportTransform(vpt);
    this.cullViewport(false);
    this.canvas.requestRenderAll();
    this.emitViewportNow();
  }

  private syncViewportFromCanvas() {
    const vpt = this.canvas.viewportTransform;
    this.viewport = {
      zoom: vpt?.[0] ?? this.viewport.zoom,
      panX: vpt?.[4] ?? 0,
      panY: vpt?.[5] ?? 0,
    };
  }

  private scheduleViewportEmit() {
    if (typeof requestAnimationFrame === "undefined") {
      this.emitViewportNow();
      return;
    }
    if (this.viewportEmitRaf != null) return;
    this.viewportEmitRaf = requestAnimationFrame(() => {
      this.viewportEmitRaf = null;
      this.emitViewportNow();
    });
  }

  private emitViewportNow() {
    this.cullViewport(true);
    for (const listener of this.viewportListeners) {
      listener({ ...this.viewport });
    }
  }

  /** Skip paint/hit-test for objects outside the editor viewport. */
  private cullViewport(requestRender: boolean) {
    if (this.disposed) return;
    const changed = cullOffscreenObjects(this.canvas);
    if (changed > 0 && requestRender) {
      this.canvas.requestRenderAll();
    }
  }

  private emitSelection() {
    const kind = this.getSelectionKind();
    for (const listener of this.selectionListeners) listener(kind);
  }

  private isHandMode() {
    return this.tool === "hand" || this.spacePan || this.shiftPan;
  }

  private syncInteraction() {
    const hand = this.isHandMode();
    const drawing = this.tool === "pen" && !hand;
    const placing =
      !hand &&
      !drawing &&
      (this.tool === "frame" ||
        this.tool === "section" ||
        this.tool === "text" ||
        isShapeTool(this.tool));

    this.canvas.isDrawingMode = drawing;
    this.canvas.selection = !hand && !drawing && this.tool === "select";
    this.canvas.skipTargetFind = hand || drawing || placing;
    this.canvas.defaultCursor = hand
      ? "grab"
      : drawing || placing
        ? "crosshair"
        : "default";
    this.canvas.hoverCursor = hand ? "grab" : "move";

    if (drawing) {
      const brush = this.canvas.freeDrawingBrush;
      if (brush) {
        brush.color = this.brush.color;
        brush.width = this.brush.width;
      }
    }
  }

  private bindEvents() {
    this.canvas.on("object:modified", (opt) => {
      this.clearAlignGuides();
      const target = opt.target as InfinityMeta | undefined;
      if (isInfinityFrame(target)) {
        hydrateFrameClipsOnCanvas(this.canvas);
      }
      this.frameDrag = null;
      this.commit();
      this.maybeOfferApplyAcrossSlides(opt.target ?? null);
    });
    this.canvas.on("text:editing:exited", (opt) => {
      this.commit();
      this.maybeOfferApplyAcrossSlides(opt.target ?? null);
    });
    this.canvas.on("path:created", () => this.commit());
    this.canvas.on("selection:created", () => {
      this.normalizeCurrentSelection();
      this.emitSelection();
      this.emitApplyOffer(null);
    });
    this.canvas.on("selection:updated", () => {
      this.normalizeCurrentSelection();
      this.emitSelection();
      this.emitApplyOffer(null);
    });
    this.canvas.on("selection:cleared", () => {
      this.emitSelection();
      this.emitApplyOffer(null);
    });
    this.canvas.on("mouse:dblclick", (opt) => {
      const target = opt.target;
      if (!isMediaObject(target)) return;
      if (toggleMediaPlayback(target)) {
        syncAudioPlayerChrome(target);
        this.canvas.requestRenderAll();
      }
    });

    // Keep move smooth: enable cache without dirtying via set() every tick.
    // Never cache live video/audio — Fabric would freeze the first frame.
    this.canvas.on("object:moving", (opt) => {
      const target = opt.target;
      if (!target) return;
      if (!isMediaObject(target) && !target.objectCaching) {
        target.objectCaching = true;
      }
      this.moveFrameChildrenWithFrame(target);
      this.applyAlignGuides(target);
    });

    this.canvas.on("mouse:up", () => {
      this.clearAlignGuides();
      this.frameDrag = null;
      this.frameDrags.clear();
    });

    this.canvas.on("after:render", (opt) => {
      this.paintAlignGuides(opt.ctx);
    });

    this.canvas.on("mouse:wheel", (opt) => {
      const event = opt.e as WheelEvent;
      event.preventDefault();
      event.stopPropagation();
      // Shift + wheel pans the canvas; plain wheel zooms.
      if (event.shiftKey) {
        const dx = event.deltaX || event.deltaY;
        const dy = event.deltaX ? event.deltaY : 0;
        this.panBy(-dx, -dy);
        return;
      }
      this.wheelZoomAccum *= event.deltaY > 0 ? 0.92 : 1.08;
      this.wheelZoomPoint = { x: event.offsetX, y: event.offsetY };
      if (this.wheelZoomRaf != null) return;
      if (typeof requestAnimationFrame === "undefined") {
        const point = this.wheelZoomPoint;
        const factor = this.wheelZoomAccum;
        this.wheelZoomAccum = 1;
        this.wheelZoomPoint = null;
        if (point) this.setZoom(this.viewport.zoom * factor, point);
        return;
      }
      this.wheelZoomRaf = requestAnimationFrame(() => {
        this.wheelZoomRaf = null;
        const point = this.wheelZoomPoint;
        const factor = this.wheelZoomAccum;
        this.wheelZoomAccum = 1;
        this.wheelZoomPoint = null;
        if (!point) return;
        this.setZoom(this.viewport.zoom * factor, point);
      });
    });

    this.canvas.on("mouse:down", (opt) => this.onPointerDown(opt));
    this.canvas.on("mouse:move", (opt) => this.onPointerMove(opt));
    this.canvas.on("mouse:up", (opt) => this.onPointerUp(opt));

    const el = this.canvas.upperCanvasEl;
    el.addEventListener("auxclick", this.preventAuxClick);
    el.addEventListener("contextmenu", this.preventContextMenu);

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keyup", this.onKeyUp);
      window.addEventListener("blur", this.onWindowBlur);
    }
  }

  private preventAuxClick = (event: MouseEvent) => {
    if (event.button === 1) event.preventDefault();
  };

  private preventContextMenu = (event: Event) => {
    event.preventDefault();
    const e = event as MouseEvent;
    const target = this.canvas.findTarget(e);
    if (target) {
      if (this.canvas.getActiveObjects().indexOf(target) === -1) {
        this.canvas.setActiveObject(target);
        this.emitSelection();
      }
    } else {
      this.canvas.discardActiveObject();
      this.emitSelection();
    }
    const payload: InfinityContextMenuPayload = {
      clientX: e.clientX,
      clientY: e.clientY,
      target: this.canvas.getActiveObjects().length > 0 ? "object" : "canvas",
    };
    for (const listener of this.contextMenuListeners) listener(payload);
  };

  private onWindowBlur = () => {
    this.spacePan = false;
    this.shiftPan = false;
    this.endPan();
    this.syncInteraction();
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (isTypingTarget(event.target)) return;

    if (event.code === "Space" && !event.repeat) {
      event.preventDefault();
      this.spacePan = true;
      this.syncInteraction();
      return;
    }

    if (
      (event.code === "ShiftLeft" || event.code === "ShiftRight") &&
      !event.repeat
    ) {
      this.shiftPan = true;
      this.syncInteraction();
      return;
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      this.deleteSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      this.selectAllFrames();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "g") {
      event.preventDefault();
      if (event.shiftKey) this.ungroupSelection();
      else this.groupSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "d") {
      event.preventDefault();
      void this.duplicateSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "c") {
      event.preventDefault();
      void this.copySelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "x") {
      event.preventDefault();
      void this.cutSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "v") {
      event.preventDefault();
      void this.pasteClipboard();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "0") {
      event.preventDefault();
      this.setZoom(1);
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "]") {
      event.preventDefault();
      this.bringSelectionForward();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "[") {
      event.preventDefault();
      this.sendSelectionBackward();
      return;
    }

    if (
      (event.metaKey || event.ctrlKey) &&
      (event.key === "=" || event.key === "+")
    ) {
      event.preventDefault();
      this.zoomBy(1.1);
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "-") {
      event.preventDefault();
      this.zoomBy(0.9);
      return;
    }

    if (event.shiftKey && event.code === "Digit1") {
      event.preventDefault();
      this.zoomToFit();
      return;
    }

    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const key = event.key.toLowerCase();
    if (key === "v") this.setTool("select");
    else if (key === "h") this.setTool("hand");
    else if (key === "f") this.setTool("frame");
    else if (key === "r") this.setTool("rect");
    else if (key === "o") this.setTool("ellipse");
    else if (key === "l") this.setTool(event.shiftKey ? "arrow" : "line");
    else if (key === "t") this.setTool("text");
    else if (key === "p") this.setTool("pen");
  };

  private onKeyUp = (event: KeyboardEvent) => {
    if (event.code === "Space") {
      this.spacePan = false;
      this.syncInteraction();
      return;
    }
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      this.shiftPan = false;
      this.syncInteraction();
    }
  };

  private moveFrameChildrenWithFrame(target: FabricObject) {
    const selected = new Set(this.canvas.getActiveObjects());
    const frames =
      target instanceof ActiveSelection
        ? target.getObjects().filter((obj) => isInfinityFrame(obj))
        : isInfinityFrame(target)
          ? [target]
          : [];
    if (frames.length === 0) {
      this.frameDrags.clear();
      this.frameDrag = null;
      return;
    }

    for (const frame of frames) {
      const frameId = (frame as InfinityMeta).infinityObjectId;
      if (typeof frameId !== "string" || !frameId) continue;
      const left = frame.left ?? 0;
      const top = frame.top ?? 0;
      const prev = this.frameDrags.get(frameId);
      if (!prev) {
        this.frameDrags.set(frameId, { lastLeft: left, lastTop: top });
        continue;
      }
      const dx = left - prev.lastLeft;
      const dy = top - prev.lastTop;
      prev.lastLeft = left;
      prev.lastTop = top;
      if (dx === 0 && dy === 0) continue;
      const children = this.canvas.getObjects().filter((obj) => {
        if (selected.has(obj)) return false;
        return (obj as InfinityMeta).infinityFrameId === frameId;
      });
      translateFrameChildren(children, frameId, dx, dy);
    }
  }

  private beginFrameDragFromPointer(target: FabricObject | undefined) {
    this.frameDrags.clear();
    this.frameDrag = null;
    if (!target) return;
    const frames =
      target instanceof ActiveSelection
        ? this.canvas.getActiveObjects().filter((obj) => isInfinityFrame(obj))
        : isInfinityFrame(target)
          ? [target]
          : [];
    for (const frame of frames) {
      const frameId = (frame as InfinityMeta).infinityObjectId;
      if (typeof frameId !== "string" || !frameId) continue;
      this.frameDrags.set(frameId, {
        lastLeft: frame.left ?? 0,
        lastTop: frame.top ?? 0,
      });
    }
  }

  private onPointerDown(opt: TPointerEventInfo) {
    const event = opt.e as MouseEvent;
    // Middle mouse pans; right-click opens the context menu (see preventContextMenu).
    const hand = this.isHandMode() || event.button === 1;
    if (hand) {
      event.preventDefault();
      event.stopPropagation();
      this.beginPan(event.clientX, event.clientY);
      return;
    }
    if (event.button === 2) return;

    if (this.tool === "pen" || this.tool === "select" || this.tool === "image") {
      this.beginFrameDragFromPointer(opt.target ?? undefined);
      return;
    }

    const pointer = this.canvas.getScenePoint(event);
    if (this.tool === "frame") {
      this.addFrame(pointer.x, pointer.y);
      this.setTool("select");
      return;
    }
    if (this.tool === "section") {
      this.addSection(pointer.x, pointer.y);
      this.setTool("select");
      return;
    }
    if (isShapeTool(this.tool)) {
      this.addShape(this.tool, pointer.x, pointer.y);
      this.setTool("select");
      return;
    }
    if (this.tool === "text") {
      this.addText(pointer.x, pointer.y);
      this.setTool("select");
    }
  }

  private onPointerMove(opt: TPointerEventInfo) {
    if (!this.panning || !this.lastPan) return;
    const event = opt.e as MouseEvent;
    event.preventDefault();
    this.movePan(event.clientX, event.clientY);
  }

  private onPointerUp(_opt?: TPointerEventInfo) {
    this.endPan();
  }

  private beginPan(clientX: number, clientY: number) {
    this.panning = true;
    this.lastPan = { x: clientX, y: clientY };
    this.canvas.defaultCursor = "grabbing";
    this.canvas.selection = false;
    this.canvas.skipTargetFind = true;
    if (this.canvas.getActiveObject()) {
      this.canvas.discardActiveObject();
      this.canvas.requestRenderAll();
    }
    this.bindWindowPanListeners();
  }

  private movePan(clientX: number, clientY: number) {
    if (!this.lastPan) return;
    const dx = clientX - this.lastPan.x;
    const dy = clientY - this.lastPan.y;
    this.lastPan = { x: clientX, y: clientY };
    if (dx === 0 && dy === 0) return;
    this.panBy(dx, dy);
  }

  private endPan() {
    if (!this.panning) return;
    this.panning = false;
    this.lastPan = null;
    this.unbindWindowPanListeners();
    this.syncInteraction();
    this.emitViewportNow();
  }

  private onWindowPointerMove = (event: MouseEvent) => {
    if (!this.panning) return;
    event.preventDefault();
    this.movePan(event.clientX, event.clientY);
  };

  private onWindowPointerUp = () => {
    this.endPan();
  };

  private bindWindowPanListeners() {
    if (this.panListenersBound || typeof window === "undefined") return;
    this.panListenersBound = true;
    window.addEventListener("pointermove", this.onWindowPointerMove);
    window.addEventListener("pointerup", this.onWindowPointerUp);
    window.addEventListener("pointercancel", this.onWindowPointerUp);
  }

  private unbindWindowPanListeners() {
    if (!this.panListenersBound || typeof window === "undefined") return;
    this.panListenersBound = false;
    window.removeEventListener("pointermove", this.onWindowPointerMove);
    window.removeEventListener("pointerup", this.onWindowPointerUp);
    window.removeEventListener("pointercancel", this.onWindowPointerUp);
  }

  private applyAlignGuides(target: FabricObject) {
    const moving = target.getBoundingRect();
    const others: Array<{ left: number; top: number; width: number; height: number }> =
      [];
    for (const obj of this.canvas.getObjects()) {
      if (obj === target) continue;
      if (target instanceof ActiveSelection && target.getObjects().includes(obj)) {
        continue;
      }
      // Don't pay for offscreen geometry during drag.
      if (!isObjectInViewportForMath(obj)) continue;
      const bound = obj.getBoundingRect();
      others.push({
        left: bound.left,
        top: bound.top,
        width: bound.width,
        height: bound.height,
      });
    }

    const snapped = snapBoundsToGuides(
      {
        left: moving.left,
        top: moving.top,
        width: moving.width,
        height: moving.height,
      },
      others,
    );

    const dx = snapped.left - moving.left;
    const dy = snapped.top - moving.top;
    if (dx !== 0 || dy !== 0) {
      target.set({
        left: (target.left ?? 0) + dx,
        top: (target.top ?? 0) + dy,
      });
      target.setCoords();
    }
    this.alignGuides = snapped.guides;
  }

  private clearAlignGuides() {
    if (this.alignGuides.length === 0) return;
    this.alignGuides = [];
    this.canvas.requestRenderAll();
  }

  private paintAlignGuides(ctx: CanvasRenderingContext2D) {
    if (this.alignGuides.length === 0) return;
    const vpt = this.canvas.viewportTransform;
    if (!vpt) return;

    const width = this.canvas.getWidth();
    const height = this.canvas.getHeight();
    ctx.save();
    ctx.strokeStyle = "#F453C4";
    ctx.lineWidth = 1;
    ctx.setLineDash([]);

    for (const guide of this.alignGuides) {
      ctx.beginPath();
      if (guide.axis === "x") {
        const x = guide.value * vpt[0] + vpt[4];
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      } else {
        const y = guide.value * vpt[3] + vpt[5];
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

import {
  Canvas,
  FabricObject,
  PencilBrush,
  config as fabricConfig,
  type TPointerEventInfo,
} from "fabric";
import { type AlignGuide } from "@/lib/infinity/align-guides";
import { HistoryStack } from "@/lib/infinity/history";
import { startVideoRenderLoop } from "@/lib/infinity/media-objects";
import {
  DEFAULT_BRUSH,
  DEFAULT_ZOOM,
  type GenerationHistoryItem,
  type InfinityBrush,
  type InfinityDocument,
  type InfinitySelectionKind,
  type InfinityTool,
  type InfinityViewport,
} from "@/lib/infinity/types";
import {
  applySelectionChrome,
  SELECTION_BLUE,
  type ApplyOfferListener,
  type ChangeListener,
  type ContextMenuListener,
  type FrameBgOfferListener,
  type FrameDragState,
  type SelectionListener,
  type ToolListener,
  type ViewportListener,
} from "@/lib/infinity/manager-chrome";
import { preferFrameChildTarget } from "@/lib/infinity/frame-parent";
import type { ImageFxState } from "@/lib/infinity/image-fx";
import type { ObjectFxState } from "@/lib/infinity/object-fx";
import * as apply_across from "@/lib/infinity/manager/apply-across";
import * as selection from "@/lib/infinity/manager/selection";
import * as documentApi from "@/lib/infinity/manager/document";
import * as viewport from "@/lib/infinity/manager/viewport";
import * as clipboard from "@/lib/infinity/manager/clipboard";
import * as insert from "@/lib/infinity/manager/insert";
import * as media from "@/lib/infinity/manager/media";
import * as objects from "@/lib/infinity/manager/objects";
import * as capture from "@/lib/infinity/manager/capture";
import * as events from "@/lib/infinity/manager/events";
import * as keyboard from "@/lib/infinity/manager/keyboard";
import * as pointer from "@/lib/infinity/manager/pointer";
import * as align from "@/lib/infinity/manager/align";
import * as frameBg from "@/lib/infinity/manager/frame-bg";

/** Bump when the live manager API changes so HMR can replace a stale instance. */
export const INFINITY_MANAGER_API = 5;

export class InfinityManager {
  readonly api = INFINITY_MANAGER_API;
  readonly canvas: Canvas;
  readonly history = new HistoryStack<InfinityDocument>(20);
  tool: InfinityTool = "select";
  brush: InfinityBrush = { ...DEFAULT_BRUSH };
  viewport: InfinityViewport = { zoom: DEFAULT_ZOOM, panX: 0, panY: 0 };
  generationHistory: GenerationHistoryItem[] = [];
  silent = false;
  disposed = false;
  /** Bumps on each loadDocument / dispose so in-flight image loads don't render into a dead canvas. */
  loadEpoch = 0;
  /** Serializes load/restore so overlapping hydrations cannot clobber paint flags. */
  loadQueue: Promise<void> = Promise.resolve();
  spacePan = false;
  shiftPan = false;
  panning = false;
  lastPan: { x: number; y: number } | null = null;
  panListenersBound = false;
  viewportEmitRaf: number | null = null;
  wheelZoomRaf: number | null = null;
  wheelZoomAccum = 1;
  wheelZoomPoint: { x: number; y: number } | null = null;
  commitTimer: ReturnType<typeof setTimeout> | null = null;
  changeListeners = new Set<ChangeListener>();
  viewportListeners = new Set<ViewportListener>();
  toolListeners = new Set<ToolListener>();
  selectionListeners = new Set<SelectionListener>();
  contextMenuListeners = new Set<ContextMenuListener>();
  applyOfferListeners = new Set<ApplyOfferListener>();
  frameBgOfferListeners = new Set<FrameBgOfferListener>();
  frameBgOffer: { frameId: string } | null = null;
  dismissedFrameBgOffer: string | null = null;
  clipboard: FabricObject[] = [];
  alignGuides: AlignGuide[] = [];
  lastMarquee: { left: number; top: number; width: number; height: number } | null = null;
  additiveSelectionBase: FabricObject[] | null = null;
  /** Selection snapshot from mouse:down:before, before Fabric updates the active object. */
  selectionOnDown: FabricObject[] = [];
  frameDrag: FrameDragState | null = null;
  frameDrags = new Map<string, { lastLeft: number; lastTop: number }>();
  normalizingSelection = false;
  stopVideoLoop: (() => void) | null = null;

  constructor(element: HTMLCanvasElement) {
    applySelectionChrome();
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
      selectionKey: ["ctrlKey", "metaKey"],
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
    const findTarget = this.canvas.findTarget.bind(this.canvas);
    this.canvas.findTarget = ((event) => {
      const hit = findTarget(event);
      const active = this.canvas.getActiveObject();
      if (active && hit === active) {
        const viewportPoint = this.canvas.getViewportPoint(event);
        if (active.findControl(viewportPoint)) return hit;
      }
      const pointer = this.canvas.getScenePoint(event);
      return preferFrameChildTarget(this.canvas, hit, pointer);
    }) as typeof this.canvas.findTarget;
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
    this.frameBgOfferListeners.clear();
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
  emitApplyOffer(role: string | null) { return apply_across.emitApplyOffer(this, role); }
  findSlideFrame(frameId: string): FabricObject | null { return apply_across.findSlideFrame(this, frameId); }
  canApplyActiveAcrossSlides(): boolean { return apply_across.canApplyActiveAcrossSlides(this); }
  maybeOfferApplyAcrossSlides(target?: FabricObject | null) { return apply_across.maybeOfferApplyAcrossSlides(this, target); }
  async applyActiveAcrossSlides(): Promise<number> { return apply_across.applyActiveAcrossSlides(this); }
  onFrameBgOffer(listener: FrameBgOfferListener) {
    this.frameBgOfferListeners ??= new Set();
    this.frameBgOfferListeners.add(listener);
    return () => this.frameBgOfferListeners.delete(listener);
  }
  emitFrameBgOffer(payload: { frameId: string } | null) { return frameBg.emitFrameBgOffer(this, payload); }
  maybeOfferFrameBackground() { return frameBg.maybeOfferFrameBackground(this); }
  dismissFrameBackgroundOffer() { return frameBg.dismissFrameBackgroundOffer(this); }
  async acceptFrameBackgroundOffer(): Promise<boolean> { return frameBg.acceptFrameBackgroundOffer(this); }
  onViewport(listener: ViewportListener) {
    this.viewportListeners.add(listener);
    return () => { this.viewportListeners.delete(listener); };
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
  getTool() { return this.tool; }
  getBrush() { return { ...this.brush }; }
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
  getViewport() { return { ...this.viewport }; }
  getSelectionKind(): InfinitySelectionKind { return selection.getSelectionKind(this); }
  getActiveObject() { return selection.getActiveObject(this); }
  getPrimaryObject() { return selection.getPrimaryObject(this); }
  ensureSelectionObjectId(): string | null { return selection.ensureSelectionObjectId(this); }
  getActiveObjects() { return selection.getActiveObjects(this); }
  ensureObjectId(obj: FabricObject | null): string | null { return selection.ensureObjectId(this, obj); }
  captureObjectDataUrl(obj: FabricObject | null, format: "png" | "jpeg" = "jpeg", quality = 0.86): string | null {
    return capture.captureObjectDataUrl(this, obj, format, quality);
  }
  getObjects() { return selection.getObjects(this); }
  listCanvasImages() { return selection.listCanvasImages(this); }
  clearSelection() { return selection.clearSelection(this); }
  selectObject(obj: FabricObject) { return selection.selectObject(this, obj); }
  selectAllFrames() { return selection.selectAllFrames(this); }
  listSelectedFrameRects() { return selection.listSelectedFrameRects(this); }
  groupSelection() { return selection.groupSelection(this); }
  ungroupSelection() { return selection.ungroupSelection(this); }
  selectionIsGrouped() { return selection.selectionIsGrouped(this); }
  setActiveObjects(objects: FabricObject[]) { return selection.setActiveObjects(this, objects); }
  normalizeCurrentSelection() { return selection.normalizeCurrentSelection(this); }
  selectObjectAt(index: number) { return selection.selectObjectAt(this, index); }
  setGenerationHistory(items: GenerationHistoryItem[]) { return documentApi.setGenerationHistory(this, items); }
  getGenerationHistory() { return documentApi.getGenerationHistory(this); }
  resize(width: number, height: number) { return viewport.resize(this, width, height); }
  async loadDocument(doc: InfinityDocument) { return documentApi.loadDocument(this, doc); }
  snapshot(): InfinityDocument { return documentApi.snapshot(this); }
  commit() { return documentApi.commit(this); }
  scheduleCommit(delayMs = 120) { return documentApi.scheduleCommit(this, delayMs); }
  async runSilent(fn: () => void | Promise<void>) { return documentApi.runSilent(this, fn); }
  undo() { return documentApi.undo(this); }
  redo() { return documentApi.redo(this); }
  canUndo() { return documentApi.canUndo(this); }
  canRedo() { return documentApi.canRedo(this); }
  listLocalHistory() { return documentApi.listLocalHistory(this); }
  restoreLocalHistory(index: number) { return documentApi.restoreLocalHistory(this, index); }
  setZoom(zoom: number, center?: { x: number; y: number }) { return viewport.setZoom(this, zoom, center); }
  zoomBy(factor: number, center?: { x: number; y: number }) { return viewport.zoomBy(this, factor, center); }
  zoomToFit(padding = 64) { return viewport.zoomToFit(this, padding); }
  zoomToObjects(objects: FabricObject[], padding = 64) { return viewport.zoomToObjects(this, objects, padding); }
  fitSceneRect(
    box: { left: number; top: number; width: number; height: number },
    padding = 64,
  ) {
    return viewport.fitSceneRect(this, box, padding);
  }
  async duplicateSelection() { return clipboard.duplicateSelection(this); }
  async copySelection() { return clipboard.copySelection(this); }
  async cutSelection() { return clipboard.cutSelection(this); }
  async pasteClipboard(offset = 24) { return clipboard.pasteClipboard(this, offset); }
  hasClipboard() { return clipboard.hasClipboard(this); }
  bringSelectionForward() { return clipboard.bringSelectionForward(this); }
  sendSelectionBackward() { return clipboard.sendSelectionBackward(this); }
  bringSelectionToFront() { return clipboard.bringSelectionToFront(this); }
  sendSelectionToBack() { return clipboard.sendSelectionToBack(this); }
  toggleSelectionVisibility(): boolean | null { return clipboard.toggleSelectionVisibility(this); }
  isSelectionVisible() { return clipboard.isSelectionVisible(this); }
  onContextMenu(listener: ContextMenuListener) {
    this.contextMenuListeners.add(listener);
    return () => { this.contextMenuListeners.delete(listener); };
  }
  panBy(dx: number, dy: number) { return viewport.panBy(this, dx, dy); }
  async addImageFromUrl(url: string, left = 0, top = 0) { return media.addImageFromUrl(this, url, left, top); }
  async addInsertImage(dataUrl: string, left: number, top: number, kind: import("@/lib/infinity/insert-spec").InsertKind, spec: unknown, maxWidth: number) {
    return insert.addInsertImage(this, dataUrl, left, top, kind, spec, maxWidth);
  }
  async replaceInsertImage(dataUrl: string, kind: import("@/lib/infinity/insert-spec").InsertKind, spec: unknown) {
    return insert.replaceInsertImage(this, dataUrl, kind, spec);
  }
  readInsertEdit() { return insert.readInsertEdit(this); }
  async addVideoFromUrl(url: string, left = 0, top = 0) { return media.addVideoFromUrl(this, url, left, top); }
  async addAudioFromUrl(url: string, left = 0, top = 0, label?: string) { return media.addAudioFromUrl(this, url, left, top, label); }
  playActiveAudio(): boolean { return media.playActiveAudio(this); }
  toggleActiveMediaPlayback(): boolean { return media.toggleActiveMediaPlayback(this); }
  isActiveMediaPlaying(): boolean { return media.isActiveMediaPlaying(this); }
  isActiveMediaMuted(): boolean { return media.isActiveMediaMuted(this); }
  setActiveMediaMuted(muted: boolean): boolean { return media.setActiveMediaMuted(this, muted); }
  downloadActiveMedia(): boolean { return media.downloadActiveMedia(this); }
  getActiveMediaLabel(): string | null { return media.getActiveMediaLabel(this); }
  captureActiveImageDataUrl(): string | null { return media.captureActiveImageDataUrl(this); }
  getActiveImageFx(): ImageFxState | null { return media.getActiveImageFx(this); }
  getActiveObjectFx(): ObjectFxState | null { return media.getActiveObjectFx(this); }
  async setActiveImageFx(partial: Partial<ImageFxState>): Promise<boolean> { return media.setActiveImageFx(this, partial); }
  async setActiveObjectFx(partial: Partial<ObjectFxState>): Promise<boolean> { return media.setActiveObjectFx(this, partial); }
  async replaceActiveImageFromUrl(url: string, options?: { fit?: "stretch" | "cover" }): Promise<boolean> {
    return media.replaceActiveImageFromUrl(this, url, options);
  }
  async replaceActiveImageWithLayers(input: {
    sourceWidth: number;
    sourceHeight: number;
    layers: Array<{ name: string; left: number; top: number; width: number; height: number; dataUrl: string }>;
  }): Promise<boolean> {
    return media.replaceActiveImageWithLayers(this, input);
  }
  addFrame(left = 0, top = 0) { return objects.addFrame(this, left, top); }
  addSection(left = 0, top = 0) { return objects.addSection(this, left, top); }
  addShape(tool: InfinityTool, left = 0, top = 0) { return objects.addShape(this, tool, left, top); }
  addRect(left = 0, top = 0) { return objects.addRect(this, left, top); }
  addText(left = 0, top = 0, text = "Text") { return objects.addText(this, left, top, text); }
  updateActiveText(partial: {
    fill?: string; stroke?: string; strokeWidth?: number; fontFamily?: string; fontWeight?: string | number;
    fontSize?: number; textAlign?: string; charSpacing?: number; lineHeight?: number; underline?: boolean; linethrough?: boolean;
  }) { return objects.updateActiveText(this, partial); }
  updateAllText(partial: {
    fill?: string; stroke?: string; strokeWidth?: number; fontFamily?: string; fontWeight?: string | number;
    fontSize?: number; textAlign?: string; charSpacing?: number; lineHeight?: number; underline?: boolean; linethrough?: boolean;
  }) { return objects.updateAllText(this, partial); }
  updateActiveFrameSize(width: number, height: number) { return objects.updateActiveFrameSize(this, width, height); }
  updateActiveFrameStyle(partial: { fill?: string; stroke?: string; strokeWidth?: number }) {
    return objects.updateActiveFrameStyle(this, partial);
  }
  updateAllFramesStyle(partial: { fill?: string; stroke?: string; strokeWidth?: number }) {
    return objects.updateAllFramesStyle(this, partial);
  }
  async setFrameBackgroundImage(frame: FabricObject, src: string | null): Promise<boolean> {
    return objects.setFrameBackgroundImage(this, frame, src);
  }
  async setActiveFrameBackgroundImage(src: string | null): Promise<boolean> {
    return objects.setActiveFrameBackgroundImage(this, src);
  }
  updateActiveObjectSize(width: number, height: number) { return objects.updateActiveObjectSize(this, width, height); }
  updateActiveShapeStyle(partial: { fill?: string | null; stroke?: string | null; strokeWidth?: number; rx?: number; ry?: number }) {
    return objects.updateActiveShapeStyle(this, partial);
  }
  updateActiveSelectionStyle(partial: { fill?: string; stroke?: string; strokeWidth?: number; opacity?: number }) {
    return objects.updateActiveSelectionStyle(this, partial);
  }
  exportActiveObject(filename = "object.png") { return capture.exportActiveObject(this, filename); }
  exportCanvas(filename = "canvas.png") { return capture.exportCanvas(this, filename); }
  captureSelectionDataUrl(format: "png" | "jpeg" = "png", quality = 0.92): string | null {
    return capture.captureSelectionDataUrl(this, format, quality);
  }
  listFrameRects() { return capture.listFrameRects(this); }
  captureFrameDataUrl(rect: { left: number; top: number; width: number; height: number } | null, format: "png" | "jpeg" = "png", quality = 0.92): string | null {
    return capture.captureFrameDataUrl(this, rect, format, quality);
  }
  captureSceneRectDataUrl(rect: { left: number; top: number; width: number; height: number }, format: "png" | "jpeg", quality: number, fill?: string): string | null {
    return capture.captureSceneRectDataUrl(this, rect, format, quality, fill);
  }
  downloadDataUrl(dataUrl: string, filename: string) { return capture.downloadDataUrl(this, dataUrl, filename); }
  isActiveObjectLocked() { return objects.isActiveObjectLocked(this); }
  toggleActiveObjectLock(): boolean | null { return objects.toggleActiveObjectLock(this); }
  deleteSelection() { return clipboard.deleteSelection(this); }
  createShape(tool: InfinityTool, left: number, top: number) { return objects.createShape(this, tool, left, top); }
  async restore(doc: InfinityDocument) { return documentApi.restore(this, doc); }
  applyViewport() { return viewport.applyViewport(this); }
  syncViewportFromCanvas() { return viewport.syncViewportFromCanvas(this); }
  scheduleViewportEmit() { return viewport.scheduleViewportEmit(this); }
  emitViewportNow() { return viewport.emitViewportNow(this); }
  cullViewport(requestRender: boolean) { return viewport.cullViewport(this, requestRender); }
  emitSelection() { return viewport.emitSelection(this); }
  isHandMode() { return viewport.isHandMode(this); }
  syncInteraction() { return viewport.syncInteraction(this); }
  bindEvents() { return events.bindEvents(this); }
  preventAuxClick = (event: MouseEvent) => { events.preventAuxClick(this, event); };
  preventContextMenu = (event: Event) => { events.preventContextMenu(this, event); };
  onWindowBlur = () => { events.onWindowBlur(this); };
  onKeyDown = (event: KeyboardEvent) => { keyboard.onKeyDown(this, event); };
  onKeyUp = (event: KeyboardEvent) => { keyboard.onKeyUp(this, event); };
  moveFrameChildrenWithFrame(target: FabricObject) { return align.moveFrameChildrenWithFrame(this, target); }
  beginFrameDragFromPointer(target: FabricObject | undefined) { return align.beginFrameDragFromPointer(this, target); }
  beginFrameInteriorMarquee(opt: TPointerEventInfo) { return pointer.beginFrameInteriorMarquee(this, opt); }
  onPointerDown(opt: TPointerEventInfo) { return pointer.onPointerDown(this, opt); }
  onPointerMove(opt: TPointerEventInfo) { return pointer.onPointerMove(this, opt); }
  onPointerUp() { return pointer.onPointerUp(this); }
  beginPan(clientX: number, clientY: number) { return pointer.beginPan(this, clientX, clientY); }
  movePan(clientX: number, clientY: number) { return pointer.movePan(this, clientX, clientY); }
  endPan() { return pointer.endPan(this); }
  onWindowPointerMove = (event: PointerEvent) => { pointer.onWindowPointerMove(this, event); };
  onWindowPointerUp = () => { pointer.onWindowPointerUp(this); };
  bindWindowPanListeners() { return pointer.bindWindowPanListeners(this); }
  unbindWindowPanListeners() { return pointer.unbindWindowPanListeners(this); }
  applyAlignGuides(target: FabricObject) { return align.applyAlignGuides(this, target); }
  clearAlignGuides() { return align.clearAlignGuides(this); }
  paintAlignGuides(ctx: CanvasRenderingContext2D) { return align.paintAlignGuides(this, ctx); }
}

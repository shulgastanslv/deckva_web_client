import { ActiveSelection, Canvas, FabricObject, Pattern, PencilBrush, Shadow } from "fabric";
import { drawPatternTile, type BackgroundPatternId } from "./background-patterns";
import type { BackgroundConfig, CanvasState } from "./types";
import { CanvasCore } from "./core";
import { GridManager } from "./grid";
import { HistoryStack } from "./history";
import { ImportExportManager } from "./import_export";
import { ObjectFactory } from "./objects";
import { EffectsManager } from "./effects";
import { LayoutManager } from "./layouts";
import { Emitter } from "./events";
import { captureCanvasThumbnail } from "./thumbnail";
import { recolorIcon } from "./recolor-icon";
import { withRemoteImageCors } from "./image-cors";
import { ImageCropSession } from "./crop-session";
import { ImageEraserSession } from "./eraser-session";
import { refreshMask } from "./object-appearance";
import { reflowImageCover } from "./image-cover";
import { fitCanvasJSON, fitGeometry, type FrameSize } from "./fit-frame";
import { isAutoFlowSkippable } from "./auto-flow";
import {
  enterGroupEdit,
  exitGroupEdit,
  isUserGroup,
  stabilizeGroups,
} from "./group";
import { clearTextFontCache, refreshCanvasFonts, relayoutText } from "./paint-live";
import { preloadCanvasFonts, preloadSlideFonts } from "@/lib/fonts/slide-fonts";
import {
  bakeTextboxScale,
  configureTextboxControls,
  configureTextboxesInTree,
  isTextbox,
  onTextboxResized,
} from "./text-fit";
import { clampTextContent, TEXT_CONTENT_MAX } from "./text-refactor";
import { HoverManager } from "./hover";
import { DeckHistory } from "./deck-history";
import { sanitizeCanvasJSON } from "./sanitize-canvas-json";

const DEFAULT_BACKGROUND = "#ffffff";

export interface CanvasManagerEvents {
  /** The document was changed by the user or by undo/redo and should be persisted. */
  change: CanvasState;
  /** The whole document was replaced via `loadState` (e.g. slide switch). */
  load: CanvasState;
  selection: FabricObject | null;
  /** Double-click asked to edit a code block (existing or just created). */
  editCode: FabricObject;
  /** Double-click asked to crop an image in the dialog (not the in-canvas crop). */
  cropImage: FabricObject;
}

/**
 * Facade over a single Fabric canvas.
 *
 * Feature modules are exposed as-is (`manager.objects.addCircle()`), the manager itself
 * only owns what spans the whole document: state load/save, history, events, selection.
 *
 * Any mutation that does not fire Fabric's `object:added|modified|removed`
 * (background, reordering, etc.) must be followed by `commit()`.
 */
export class CanvasManager {
  readonly canvas: Canvas;
  readonly core: CanvasCore;
  readonly grid: GridManager;
  readonly objects: ObjectFactory;
  readonly io: ImportExportManager;
  readonly effects: EffectsManager;
  readonly layouts: LayoutManager;
  readonly crop: ImageCropSession;
  readonly eraser: ImageEraserSession;
  readonly hover: HoverManager;
  /** Undo/redo across every slide, not only the one currently open. */
  readonly deck = new DeckHistory();
  private readonly history = new HistoryStack<CanvasState>();
  private readonly events = new Emitter<CanvasManagerEvents>();
  private silentDepth = 0;
  private disposed = false;
  private loadAbort: AbortController | null = null;
  private viewportNativeWidth = 0;
  private viewportNativeHeight = 0;
  private readonly onFontsLoaded = () => {
    // Skip while a slide is loading — replaceContent already preloads + refreshes.
    // A late relayout here reflows FitContent groups and can shove objects to a corner.
    if (this.disposed || this.silentDepth > 0) return;
    refreshCanvasFonts(this.canvas);
  };

  constructor(canvasElement: HTMLCanvasElement) {
    this.core = new CanvasCore(canvasElement);
    this.canvas = this.core.canvas;
    
    this.grid = new GridManager(this.canvas);
    this.objects = new ObjectFactory(this.canvas);
    this.io = new ImportExportManager(this.canvas);
    this.effects = new EffectsManager(this.canvas);
    this.layouts = new LayoutManager(this.canvas);
    this.crop = new ImageCropSession(this.canvas, (changed) => {
      if (this.disposed || this.silentDepth > 0) return;
      if (changed) this.commit();
      this.events.emit("selection", this.getActiveObject());
    });
    this.eraser = new ImageEraserSession(this.canvas, (changed) => {
      if (this.disposed || this.silentDepth > 0) return;
      if (changed) this.commit();
      this.events.emit("selection", this.getActiveObject());
    });
    this.grid.setLayoutManager(this.layouts);
    this.hover = new HoverManager(this.canvas);
    this.history.reset(this.getState());
    this.bindCanvasEvents();
    if (typeof document !== "undefined") {
      document.fonts.addEventListener("loadingdone", this.onFontsLoaded);
    }
  }

  get isDisposed(): boolean {
    return this.disposed;
  }

  on<K extends keyof CanvasManagerEvents>(
    event: K,
    handler: (payload: CanvasManagerEvents[K]) => void,
  ): () => void {
    return this.events.on(event, handler);
  }

  getState(): CanvasState {
    return this.io.toJSON();
  }

  /** Replaces the document without recording history or emitting `change`. */
  async loadState(state: CanvasState | null): Promise<void> {
    if (this.disposed) return;
    await this.replaceContent(state);
    if (this.disposed) return;
    const loaded = this.getState();
    this.history.reset(loaded);
    this.events.emit("load", loaded);
  }

  /**
   * Several canvas mutations as one undo step.
   * A function that returns false is treated as a no-op and is not recorded.
   */
  transact(run: () => boolean | void): void {
    if (this.disposed) return;
    this.silentDepth++;
    let changed = true;
    try {
      changed = run() !== false;
    } finally {
      this.silentDepth--;
    }
    if (!changed || this.disposed) return;
    this.canvas.requestRenderAll();
    this.commit();
    this.events.emit("selection", this.getActiveObject());
  }

  /**
   * Async multi-step mutations as one undo step (skips intermediate object:added/modified commits).
   */
  async runBatched(run: () => void | Promise<void>): Promise<void> {
    if (this.disposed) return;
    this.silentDepth++;
    try {
      await run();
    } finally {
      this.silentDepth--;
    }
    if (this.disposed) return;
    this.canvas.requestRenderAll();
    this.commit();
    this.events.emit("selection", this.getActiveObject());
  }

  /** Records the current document as a new history step and notifies subscribers. */
  commit(): void {
    if (this.silentDepth > 0) return;
    const state = this.getState();
    this.history.push(state);
    this.events.emit("change", state);
  }

  async undo(): Promise<void> {
    await this.deck.undo();
  }

  async redo(): Promise<void> {
    await this.deck.redo();
  }

  get canUndo(): boolean {
    return this.deck.canUndo;
  }

  get canRedo(): boolean {
    return this.deck.canRedo;
  }

  getActiveObject(): FabricObject | null {
    return this.canvas.getActiveObject() ?? null;
  }

  updateActiveObject(updates: Partial<FabricObject>): FabricObject | null {
    const active = this.getActiveObject();
    if (!active) return null;

    const targets =
      active instanceof ActiveSelection ? active.getObjects() : [active];
    for (const target of targets) this.paintObject(target, updates);
    if (targets.length > 1) active.setCoords();

    this.canvas.renderAll();
    this.commit();
    this.events.emit("selection", active);
    return active;
  }

  /** Applies a property patch to one object, including each member of a multi-selection. */
  private paintObject(target: FabricObject, updates: Partial<FabricObject>): void {
    const textKeys = [
      "fontFamily",
      "fontSize",
      "fontWeight",
      "fontStyle",
      "underline",
      "linethrough",
      "lineHeight",
      "charSpacing",
      "textAlign",
      "backgroundColor",
      "text",
    ] as const;
    const isText = target.type === "textbox" || target.type === "text" || target.type === "i-text";
    const patch = { ...updates } as Partial<FabricObject> & { fill?: unknown; swibpSlot?: string };
    if (!isText) {
      for (const key of textKeys) delete patch[key];
    }

    const icon = target as FabricObject & { swibpIcon?: boolean };
    if (icon.swibpIcon && typeof patch.fill === "string") {
      const fill = patch.fill;
      const slot = "swibpSlot" in patch ? patch.swibpSlot : undefined;
      delete patch.fill;
      delete patch.swibpSlot;
      if (Object.keys(patch).length > 0) target.set(this.cloneShadow(patch));
      recolorIcon(target, fill, slot);
    } else {
      target.set(this.cloneShadow(patch));
    }

    if (!isText) {
      refreshMask(target);
      target.setCoords();
      return;
    }

    if (
      "fontFamily" in updates ||
      "fontSize" in updates ||
      "fontWeight" in updates ||
      "fontStyle" in updates ||
      "lineHeight" in updates ||
      "charSpacing" in updates ||
      "text" in updates
    ) {
      relayoutText(target);
    }
    refreshMask(target);
    target.setCoords();
  }

  private cloneShadow(patch: Partial<FabricObject>): Partial<FabricObject> {
    if (!patch.shadow || typeof patch.shadow !== "object") return patch;
    return { ...patch, shadow: new Shadow(patch.shadow) };
  }

  selectObject(obj: FabricObject): void {
    this.canvas.setActiveObject(obj);
    this.canvas.requestRenderAll();
  }

  removeObject(obj: FabricObject): void {
    this.canvas.remove(obj);
    this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
  }

  moveObjectTo(obj: FabricObject, index: number): void {
    this.canvas.moveObjectTo(obj, index);
    this.canvas.requestRenderAll();
    this.commit();
  }

  async setBackground(
    config: BackgroundConfig,
    meta?: { originalSrc?: string },
  ): Promise<void> {
    let preserved: string | undefined;
    if (config.type === "image") {
      const prev = this.canvas.backgroundImage as
        | (FabricObject & { swibpOriginalSrc?: string; getSrc?: () => string })
        | undefined;
      if (prev && prev.type === "image") {
        preserved =
          meta?.originalSrc ||
          prev.swibpOriginalSrc ||
          (typeof prev.getSrc === "function" ? prev.getSrc() : undefined);
      } else if (meta?.originalSrc) {
        preserved = meta.originalSrc;
      } else if (config.url) {
        preserved = config.url;
      }
    }

    await this.io.setBackground(config);

    if (config.type === "image") {
      const next = this.canvas.backgroundImage as
        | (FabricObject & { swibpOriginalSrc?: string })
        | undefined;
      if (next && next.type === "image") {
        next.set({
          swibpOriginalSrc: preserved || config.url || "",
        } as Partial<FabricObject>);
      }
    }

    this.effects.refreshBackgroundBlur();
    this.commit();
  }

  /** Repeating pattern painted over the current slide color. */
  applyBackgroundPattern(
    id: BackgroundPatternId,
    options?: { fallback?: string; scale?: number; opacity?: number; color?: string | null; commit?: boolean },
  ): void {
    const current = this.canvas.backgroundColor;
    const base = typeof current === "string" ? current : (options?.fallback ?? "#ffffff");
    const tile = drawPatternTile(id, base, {
      scale: options?.scale,
      opacity: options?.opacity,
      color: options?.color,
    });
    this.canvas.backgroundImage = undefined;
    this.canvas.backgroundColor = new Pattern({ source: tile, repeat: "repeat" });
    this.canvas.requestRenderAll();
    if (options?.commit !== false) this.commit();
  }

  /**
   * Keeps the layout when the slide frame changes.
   * Call this before the store updates `canvasDimensions`.
   */
  fitToFrame(from: FrameSize, to: FrameSize): void {
    if (from.width <= 0 || from.height <= 0) return;
    if (from.width === to.width && from.height === to.height) return;

    this.silentDepth++;
    try {
      for (const obj of this.canvas.getObjects()) {
        if (isAutoFlowSkippable(obj)) continue;
        const fitted = fitGeometry(
          {
            type: obj.type,
            left: obj.left,
            top: obj.top,
            width: obj.width,
            height: obj.height,
            scaleX: obj.scaleX,
            scaleY: obj.scaleY,
            originX: obj.originX,
            originY: obj.originY,
            angle: obj.angle,
            strokeWidth: obj.strokeWidth,
          },
          from,
          to,
        );
        obj.set({
          left: fitted.left,
          top: fitted.top,
          scaleX: fitted.scaleX,
          scaleY: fitted.scaleY,
          ...(fitted.width != null ? { width: fitted.width } : {}),
          ...(fitted.strokeWidth != null ? { strokeWidth: fitted.strokeWidth } : {}),
        });
        const shadow = obj.shadow;
        if (shadow && typeof shadow === "object") {
          shadow.blur *= fitted.shadowScale;
          shadow.offsetX *= fitted.shadowScale;
          shadow.offsetY *= fitted.shadowScale;
        }
        if (fitted.width != null && "initDimensions" in obj) {
          const text = obj as { initDimensions?: () => void };
          text.initDimensions?.();
        }
        // Photos: never stretch — re-cover into the new frame (Figma Fill).
        if (obj.type === "image") reflowImageCover(obj);
        obj.setCoords();
      }

      const background = this.canvas.backgroundImage;
      if (background && typeof background !== "string") {
        const fitted = fitCanvasJSON(
          {
            version: "6.0.0",
            objects: [],
            backgroundImage: {
              type: background.type,
              left: background.left,
              top: background.top,
              width: background.width,
              height: background.height,
              scaleX: background.scaleX,
              scaleY: background.scaleY,
            },
          },
          from,
          to,
        ).backgroundImage as { left?: number; top?: number; scaleX?: number; scaleY?: number } | undefined;
        if (fitted) {
          background.set({
            left: fitted.left,
            top: fitted.top,
            scaleX: fitted.scaleX,
            scaleY: fitted.scaleY,
          });
        }
      }
      this.canvas.requestRenderAll();
    } finally {
      this.silentDepth--;
    }

    const state = this.getState();
    this.history.rewrite((snap) => fitCanvasJSON(snap, from, to), state);
    this.deck.rewriteFrames(from, to);
    this.events.emit("change", state);
    this.deck.adoptLive();
    this.events.emit("selection", this.getActiveObject());
  }

  /** Fits the logical canvas (nativeW × nativeH) into the screen at `scale`. */
  setViewportScale(scale: number, nativeW: number, nativeH: number): void {
    const sizeChanged =
      this.viewportNativeWidth !== nativeW || this.viewportNativeHeight !== nativeH;
    this.core.setZoom(scale, nativeW, nativeH);
    if (!sizeChanged) return;
    this.viewportNativeWidth = nativeW;
    this.viewportNativeHeight = nativeH;
    this.effects.onCanvasResize();
    // Overlay was drawn for the previous frame size; rebuild for the new ratio.
    this.grid.redraw();
    this.canvas.renderAll();
  }

  /** Snapshot used for slide strips and project cards. Keeps the previous thumb if export fails. */
  captureThumbnail(): string | null {
    return captureCanvasThumbnail(this.canvas, this.disposed);
  }

  exportThumbnail(multiplier = 1): string {
    const canvas = this.canvas;
    const currentZoom = canvas.getZoom();
    const nativeW = (canvas.width || 1080) / currentZoom;
    const nativeH = (canvas.height || 1080) / currentZoom;

    canvas.setZoom(1);
    canvas.setDimensions({ width: nativeW, height: nativeH });
    canvas.renderAll();

    const dataURL = canvas.toDataURL({ format: "png", multiplier, quality: 1 });

    canvas.setZoom(currentZoom);
    canvas.setDimensions({
      width: Math.round(nativeW * currentZoom),
      height: Math.round(nativeH * currentZoom),
    });
    canvas.renderAll();

    return dataURL;
  }

  enableDrawingMode(): void {
    this.canvas.isDrawingMode = true;
    const brush = new PencilBrush(this.canvas);
    brush.width = 5;
    brush.color = "#000000";
    this.canvas.freeDrawingBrush = brush;
  }

  disableDrawingMode(): void {
    this.canvas.isDrawingMode = false;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (typeof document !== "undefined") {
      document.fonts.removeEventListener("loadingdone", this.onFontsLoaded);
    }
    this.loadAbort?.abort();
    this.loadAbort = null;
    this.eraser.disable();
    this.events.clear();
    this.grid.dispose();
    this.core.dispose();
    this.hover.dispose();
  }

  private async restoreFromHistory(state: CanvasState): Promise<void> {
    if (this.disposed) return;
    await this.replaceContent(state);
    if (this.disposed) return;
    this.events.emit("change", this.getState());
  }

  private async replaceContent(state: CanvasState | null): Promise<void> {
    // Fabric's InteractiveCanvas.clear() calls clearContext(contextTop). After dispose
    // (or while upper.ctx is temporarily unset) that throws "clearRect of undefined".
    if (this.disposed || !this.canvas.contextTop) return;

    this.loadAbort?.abort();
    const abort = new AbortController();
    this.loadAbort = abort;

    this.silentDepth++;
    this.crop.cancel();
    const keepEraser = this.eraser.active;
    this.eraser.disable();
    try {
      this.canvas.discardActiveObject();
      if (state) {
        const json = sanitizeCanvasJSON(state);
        // Faces must be ready BEFORE loadFromJSON — otherwise Fabric measures with
        // fallback (serif), FitContent groups bake wrong child coords, and a later
        // refresh shoves objects into a corner when switching slides.
        await preloadSlideFonts([json]);
        if (this.disposed || abort.signal.aborted) return;
        await this.canvas.loadFromJSON(
          withRemoteImageCors(json),
          undefined,
          { signal: abort.signal },
        );
      } else if (this.canvas.contextTop) {
        this.canvas.clear();
      }
      if (this.disposed || abort.signal.aborted || !this.canvas.contextTop) return;
      // Safety net for faces added only on live objects (not in JSON).
      await preloadCanvasFonts(this.canvas);
      if (this.disposed || abort.signal.aborted || !this.canvas.contextTop) return;
      stabilizeGroups(this.canvas.getObjects());
      configureTextboxesInTree(this.canvas.getObjects());
      this.effects.hydrate();
      refreshCanvasFonts(this.canvas);
      if (keepEraser) this.eraser.enable();
      if (!this.canvas.backgroundColor) {
        this.canvas.backgroundColor = DEFAULT_BACKGROUND;
      }
      this.grid.redraw();
      this.canvas.requestRenderAll();
      this.events.emit("selection", null);
    } catch (error) {
      if (this.disposed || abort.signal.aborted) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      throw error;
    } finally {
      if (this.loadAbort === abort) this.loadAbort = null;
      this.silentDepth--;
    }
  }

  private bindCanvasEvents(): void {
    // Callers also fire "object:modified" manually without a payload.
    const onMutation = (e?: { target?: FabricObject }) => {
      if (e?.target?.excludeFromExport) return;
      this.commit();
    };
    const onSelection = () => {
      if (this.silentDepth > 0) return;
      const active = this.getActiveObject();
      // Leave member-edit when the selection is no longer inside that group.
      for (const obj of this.canvas.getObjects()) {
        if (!isUserGroup(obj)) continue;
        const editing = (obj as FabricObject & { swibpGroupEdit?: boolean }).swibpGroupEdit;
        if (!editing) continue;
        const inside =
          active === obj ||
          (active != null && obj.getObjects().includes(active));
        if (!inside) exitGroupEdit(obj);
      }
      // Heal text that was measured before its font finished loading.
      if (isTextbox(active)) {
        const family = (active as FabricObject & { fontFamily?: string }).fontFamily;
        clearTextFontCache(family);
        relayoutText(active);
        this.canvas.requestRenderAll();
      }
      this.events.emit("selection", active);
    };

    this.canvas.on("mouse:dblclick", (e) => {
      const target = e.target as FabricObject & { swibpRole?: string } | undefined;

      if (target?.swibpRole === "code") {
        this.events.emit("editCode", target);
        return;
      }

      if (target && isUserGroup(target)) {
        // Enter member edit: next clicks hit children; grip still moves the group.
        enterGroupEdit(target);
        this.canvas.setActiveObject(target);
        this.canvas.requestRenderAll();
        this.events.emit("selection", target);
        return;
      }

      if (target?.type === "image") {
        this.events.emit("cropImage", target);
        return;
      }

      // Empty-canvas dblclick used to insert a code block — removed.
      if (!target) return;

      if (target.swibpRole === "split") this.objects.pickSplitImage();
      else if (target.swibpRole === "frame") this.objects.pickFrameImage(target);
      else this.objects.pickShapeImage(target);
    });

    this.canvas.on("object:added", (e) => {
      if (e.target?.type === "group") stabilizeGroups([e.target]);
      if (isTextbox(e.target)) configureTextboxControls(e.target);
      if ((e.target as { swibpRole?: string } | undefined)?.swibpRole === "frame") {
        this.objects.configureFrame(e.target!);
      }
      onMutation(e);
    });
    this.canvas.on("object:removed", onMutation);
    this.canvas.on("object:scaling", (e) => {
      const role = (e.target as { swibpRole?: string } | undefined)?.swibpRole;
      if (e.target && role === "frame") {
        this.objects.keepFrameProportional(e.target, e.transform?.corner);
        this.canvas.requestRenderAll();
        return;
      }
      if (!isTextbox(e.target)) return;
      // Side handles should use changeWidth; if scale leaks in, bake → rewrap.
      bakeTextboxScale(e.target);
      relayoutText(e.target);
      this.canvas.requestRenderAll();
    });
    this.canvas.on("object:resizing", (e) => {
      if (!isTextbox(e.target)) return;
      onTextboxResized(e.target);
      this.canvas.requestRenderAll();
    });
    this.canvas.on("object:modified", (e) => {
      // Defensive: never leave textboxes with scale ≠ 1 (stretches glyphs).
      if (isTextbox(e.target)) {
        bakeTextboxScale(e.target);
        relayoutText(e.target);
      }
      // Images: bake non-uniform resize into a fresh cover crop (no stretch).
      // Skip pure move / rotate / uniform scale — those keep a correct cover.
      const imageRole = (e.target as { swibpRole?: string } | undefined)?.swibpRole;
      if (e.target?.type === "image" && !this.crop.active && imageRole !== "frame") {
        const sx = Math.abs(e.target.scaleX || 1);
        const sy = Math.abs(e.target.scaleY || 1);
        if (Math.abs(sx - sy) > 0.001) {
          reflowImageCover(e.target);
        }
      }
      onMutation(e);
    });
    this.canvas.on("text:changed", (e) => {
      const target = e.target as FabricObject & { text?: string } | undefined;
      if (!target) return;
      const raw = target.text ?? "";
      if (raw.length > TEXT_CONTENT_MAX) {
        target.set({ text: clampTextContent(raw) });
      }
      if (isTextbox(target)) relayoutText(target);
      this.canvas.requestRenderAll();
    });
    this.canvas.on("selection:created", onSelection);
    this.canvas.on("selection:updated", onSelection);
    this.canvas.on("selection:cleared", onSelection);
  }
}

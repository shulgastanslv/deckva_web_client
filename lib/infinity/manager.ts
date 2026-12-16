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
  type TPointerEventInfo,
} from "fabric";

import { HistoryStack } from "@/lib/infinity/history";
import {
  documentFromCanvas,
  loadDocumentOntoCanvas,
} from "@/lib/infinity/serialize";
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

const MIN_ZOOM = 0.05;
const MAX_ZOOM = 4;
const SELECTION_GRAY = "#a3a3a3";

type InfinityMeta = FabricObject & {
  infinityKind?: string;
  name?: string;
};

function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

function applySelectionChrome() {
  FabricObject.ownDefaults = {
    ...FabricObject.ownDefaults,
    borderColor: SELECTION_GRAY,
    cornerColor: "#ffffff",
    cornerStrokeColor: SELECTION_GRAY,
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
  private readonly history = new HistoryStack<InfinityDocument>();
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
  private spacePan = false;
  private panning = false;
  private lastPan: { x: number; y: number } | null = null;
  private viewportEmitRaf: number | null = null;
  private changeListeners = new Set<ChangeListener>();
  private viewportListeners = new Set<ViewportListener>();
  private toolListeners = new Set<ToolListener>();
  private selectionListeners = new Set<SelectionListener>();

  constructor(element: HTMLCanvasElement) {
    applySelectionChrome();

    this.canvas = new Canvas(element, {
      width: element.clientWidth || 800,
      height: element.clientHeight || 600,
      backgroundColor: "transparent",
      selection: true,
      selectionColor: "rgba(163,163,163,0.12)",
      selectionBorderColor: SELECTION_GRAY,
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
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.viewportEmitRaf != null && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.viewportEmitRaf);
      this.viewportEmitRaf = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keyup", this.onKeyUp);
    }
    this.changeListeners.clear();
    this.viewportListeners.clear();
    this.toolListeners.clear();
    this.selectionListeners.clear();
    void this.canvas.dispose();
  }

  onChange(listener: ChangeListener) {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  onViewport(listener: ViewportListener) {
    this.viewportListeners.add(listener);
    return () => this.viewportListeners.delete(listener);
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
    if (obj.infinityKind === "frame" || obj.name === "frame") return "frame";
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

  setGenerationHistory(items: GenerationHistoryItem[]) {
    this.generationHistory = [...items];
  }

  getGenerationHistory() {
    return [...this.generationHistory];
  }

  resize(width: number, height: number) {
    if (this.disposed) return;
    this.canvas.setDimensions({
      width: Math.max(1, Math.round(width)),
      height: Math.max(1, Math.round(height)),
    });
    this.canvas.requestRenderAll();
  }

  async loadDocument(doc: InfinityDocument) {
    this.silent = true;
    try {
      this.generationHistory = [...(doc.generationHistory ?? [])];
      if (doc.viewport) {
        this.viewport = { ...doc.viewport };
        this.applyViewport();
      }
      await loadDocumentOntoCanvas(this.canvas, doc);
      this.history.reset(this.snapshot());
      this.emitSelection();
    } finally {
      this.silent = false;
    }
  }

  snapshot(): InfinityDocument {
    return documentFromCanvas(
      this.canvas,
      this.viewport,
      this.generationHistory,
    );
  }

  commit() {
    if (this.silent || this.disposed) return;
    const doc = this.snapshot();
    this.history.push(doc);
    for (const listener of this.changeListeners) listener(doc);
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

  panBy(dx: number, dy: number) {
    this.canvas.relativePan(new Point(dx, dy));
    this.syncViewportFromCanvas();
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

  addFrame(left = 0, top = 0, label = "Frame") {
    this.silent = true;
    try {
      const frame = new Rect({
        left,
        top,
        width: FRAME_W,
        height: FRAME_H,
        fill: "#ffffff",
        stroke: "#e5e5e5",
        strokeWidth: 2,
        rx: 0,
        ry: 0,
        selectable: true,
        name: "frame",
      });
      (frame as InfinityMeta).infinityKind = "frame";
      this.canvas.add(frame);

      const title = new Textbox(label, {
        left: left + 24,
        top: top - 48,
        width: 320,
        fontSize: 28,
        fill: "#737373",
        fontFamily: "Inter, sans-serif",
        selectable: true,
        editable: true,
      });
      this.canvas.add(title);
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
    fontFamily?: string;
    fontWeight?: string | number;
    fontSize?: number;
    textAlign?: string;
  }) {
    const obj = this.canvas.getActiveObject();
    if (!obj || (obj.type !== "textbox" && obj.type !== "i-text" && obj.type !== "text")) {
      return;
    }
    obj.set(partial);
    this.canvas.requestRenderAll();
    this.commit();
  }

  updateActiveFrameSize(width: number, height: number) {
    const obj = this.canvas.getActiveObject() as InfinityMeta | undefined;
    if (!obj || (obj.infinityKind !== "frame" && obj.name !== "frame")) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    obj.set({ width: w, height: h, scaleX: 1, scaleY: 1 });
    obj.setCoords();
    this.canvas.requestRenderAll();
    this.commit();
  }

  deleteSelection() {
    const active = this.canvas.getActiveObjects();
    if (active.length === 0) return;
    this.silent = true;
    try {
      this.canvas.discardActiveObject();
      for (const obj of active) this.canvas.remove(obj);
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
        return new Line([left, top, left + 240, top + 240], {
          stroke,
          strokeWidth: 3,
          selectable: true,
        });
      case "arrow": {
        const line = new Line([left, top + 120, left + 220, top + 120], {
          stroke,
          strokeWidth: 3,
          selectable: true,
        });
        (line as InfinityMeta).infinityKind = "arrow";
        return line;
      }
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
    for (const listener of this.viewportListeners) {
      listener({ ...this.viewport });
    }
  }

  private emitSelection() {
    const kind = this.getSelectionKind();
    for (const listener of this.selectionListeners) listener(kind);
  }

  private isHandMode() {
    return this.tool === "hand" || this.spacePan;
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
    this.canvas.on("object:modified", () => this.commit());
    this.canvas.on("path:created", () => this.commit());
    this.canvas.on("selection:created", () => this.emitSelection());
    this.canvas.on("selection:updated", () => this.emitSelection());
    this.canvas.on("selection:cleared", () => this.emitSelection());

    // Keep move smooth: cache bitmap while dragging, refresh after.
    this.canvas.on("object:moving", (opt) => {
      const target = opt.target;
      if (!target) return;
      target.set("objectCaching", true);
    });

    this.canvas.on("mouse:wheel", (opt) => {
      const event = opt.e as WheelEvent;
      event.preventDefault();
      event.stopPropagation();
      const delta = event.deltaY;
      const zoom = clampZoom(this.viewport.zoom * (delta > 0 ? 0.92 : 1.08));
      this.setZoom(zoom, { x: event.offsetX, y: event.offsetY });
    });

    this.canvas.on("mouse:down", (opt) => this.onPointerDown(opt));
    this.canvas.on("mouse:move", (opt) => this.onPointerMove(opt));
    this.canvas.on("mouse:up", () => this.onPointerUp());

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keyup", this.onKeyUp);
    }
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (isTypingTarget(event.target)) return;

    if (event.code === "Space" && !event.repeat) {
      event.preventDefault();
      this.spacePan = true;
      this.syncInteraction();
      return;
    }

    if ((event.key === "Delete" || event.key === "Backspace")) {
      this.deleteSelection();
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

    if ((event.metaKey || event.ctrlKey) && (event.key === "=" || event.key === "+")) {
      event.preventDefault();
      this.zoomBy(1.1);
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "-") {
      event.preventDefault();
      this.zoomBy(0.9);
      return;
    }

    if (event.shiftKey && event.key === "1") {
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
    else if (key === "l" && event.shiftKey) this.setTool("arrow");
    else if (key === "l") this.setTool("line");
    else if (key === "t") this.setTool("text");
    else if (key === "p") this.setTool("pen");
  };

  private onKeyUp = (event: KeyboardEvent) => {
    if (event.code === "Space") {
      this.spacePan = false;
      this.syncInteraction();
    }
  };

  private onPointerDown(opt: TPointerEventInfo) {
    const event = opt.e as MouseEvent;
    const hand =
      this.isHandMode() || event.button === 1 || event.button === 2;
    if (hand) {
      event.preventDefault();
      this.panning = true;
      this.lastPan = { x: event.clientX, y: event.clientY };
      this.canvas.defaultCursor = "grabbing";
      this.canvas.selection = false;
      this.canvas.skipTargetFind = true;
      if (this.canvas.getActiveObject()) {
        this.canvas.discardActiveObject();
        this.canvas.requestRenderAll();
      }
      return;
    }

    if (this.tool === "pen" || this.tool === "select" || this.tool === "image") {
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
    const dx = event.clientX - this.lastPan.x;
    const dy = event.clientY - this.lastPan.y;
    this.lastPan = { x: event.clientX, y: event.clientY };
    if (dx === 0 && dy === 0) return;
    this.panBy(dx, dy);
  }

  private onPointerUp() {
    if (!this.panning) return;
    this.panning = false;
    this.lastPan = null;
    this.syncInteraction();
    this.emitViewportNow();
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

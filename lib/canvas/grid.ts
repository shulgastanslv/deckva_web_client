import {
  Canvas,
  Line,
  Rect,
  Pattern,
  Object as FabricObject,
  Point,
  util,
} from "fabric";
import { applyCoverFit, coverZoomOf, cropFocusOf } from "./image-cover";
import { LayoutManager } from "./layouts";
import { splitFrame, type CanvasSplit } from "./splits";

type Bounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
};

export interface GridSettings {
  columns: number;
  rows: number;
  margin: number;
  color: string;
  opacity: number;
  snapToGrid: boolean;
}

/**
 * Figma-style layout grid (columns × rows + margin) + smart guides.
 * While an object is dragged it snaps to the edges and centers of its
 * neighbors, and to the slide. When snap is on and the grid is visible,
 * objects also snap to layout lines.
 */
export class GridManager {
  private canvas: Canvas;
  public isGridVisible = false;
  private gridColumns = 4;
  private gridRows = 4;
  private gridMargin = 64;
  private gridColor = "#9747FF";
  private gridOpacity = 0.16;
  private snapToGrid = true;
  private gridOverlay: Rect | null = null;
  private guideLines: Line[] = [];
  private snapThreshold = 8;
  private layoutManager: LayoutManager | null = null;
  private disposed = false;
  /** Cache key for the last layout pattern tile (avoids rebuild on every slide switch). */
  private patternKey = "";
  private patternSource: HTMLCanvasElement | null = null;
  private keepOnTopBound = false;
  private frontRaf = 0;

  constructor(canvas: Canvas) {
    this.canvas = canvas;
    this.setupSmartGuides();
    this.bindKeepOnTop();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.unbindKeepOnTop();
    if (this.frontRaf) cancelAnimationFrame(this.frontRaf);
    this.frontRaf = 0;
    this.clearGuides();
    this.hideGrid();
    this.patternKey = "";
    this.patternSource = null;
  }

  public setLayoutManager(manager: LayoutManager) {
    this.layoutManager = manager;
  }

  /** Image area for a screen split, using the same size and margin as the layout grid. */
  public splitBounds(split: CanvasSplit) {
    const { width, height } = this.getLogicalSize();
    return splitFrame(split, { width, height }, this.gridMargin);
  }

  public applySettings(settings: Partial<GridSettings>) {
    if (settings.columns != null) {
      this.gridColumns = Math.max(0, Math.min(24, Math.round(settings.columns)));
    }
    if (settings.rows != null) {
      this.gridRows = Math.max(0, Math.min(24, Math.round(settings.rows)));
    }
    if (settings.margin != null) {
      this.gridMargin = Math.max(0, Math.round(settings.margin));
    }
    if (settings.color != null) this.gridColor = settings.color;
    if (settings.opacity != null) {
      this.gridOpacity = Math.min(1, Math.max(0, settings.opacity));
    }
    if (settings.snapToGrid != null) this.snapToGrid = settings.snapToGrid;
    if (this.isGridVisible) this.refreshGrid();
  }

  public setSnapToGrid(enabled: boolean) {
    this.snapToGrid = enabled;
  }

  public setSnapThreshold(px: number) {
    this.snapThreshold = Math.max(2, px);
  }

  public toggleGrid() {
    if (this.isGridVisible) this.hideGrid();
    else this.showGrid();
  }

  public showGrid() {
    this.isGridVisible = true;
    this.refreshGrid();
  }

  public setVisible(visible: boolean) {
    if (visible) this.showGrid();
    else this.hideGrid();
  }

  /** Canvas content was replaced (loadFromJSON/clear) and the grid overlay is gone. */
  public redraw() {
    if (this.isGridVisible) this.refreshGrid();
  }

  public hideGrid() {
    this.isGridVisible = false;
    this.detachOverlay();
    this.canvas.requestRenderAll();
  }

  private overlayOnCanvas() {
    return (
      this.gridOverlay != null && this.canvas.getObjects().includes(this.gridOverlay)
    );
  }

  private detachOverlay() {
    if (!this.gridOverlay) return;
    if (this.overlayOnCanvas()) this.canvas.remove(this.gridOverlay);
    this.gridOverlay = null;
  }

  /** Instantly center the active object on the canvas. */
  public centerObject(
    obj: FabricObject,
    axis: "horizontal" | "vertical" | "both" = "both",
  ): void {
    const { width, height } = this.getLogicalSize();
    const center = obj.getCenterPoint();
    const next = new Point(
      axis === "vertical" ? center.x : width / 2,
      axis === "horizontal" ? center.y : height / 2,
    );
    this.setCenter(obj, next.x, next.y);
    this.canvas.requestRenderAll();
  }

  private getLogicalSize() {
    const zoom = this.canvas.getZoom() || 1;
    return {
      width: (this.canvas.getWidth() || 1080) / zoom,
      height: (this.canvas.getHeight() || 1080) / zoom,
      zoom,
    };
  }

  private getBounds(obj: FabricObject): Bounds {
    const center = obj.getCenterPoint();
    const width = obj.getScaledWidth();
    const height = obj.getScaledHeight();
    return {
      left: center.x - width / 2,
      top: center.y - height / 2,
      right: center.x + width / 2,
      bottom: center.y + height / 2,
      width,
      height,
      centerX: center.x,
      centerY: center.y,
    };
  }

  private setCenter(obj: FabricObject, x: number, y: number) {
    const scene = new Point(x, y);
    // Grouped objects store left/top in the parent plane. Snap math is in
    // scene space, so write it back through the group's transform.
    const local = obj.group
      ? scene.transform(util.invertTransform(obj.group.calcTransformMatrix()))
      : scene;
    obj.setPositionByOrigin(local, "center", "center");
    obj.setCoords();
  }

  private isSnapTarget(obj: FabricObject): boolean {
    if (obj === this.gridOverlay) return false;
    if (obj.excludeFromExport) return false;
    if (obj.selectable === false && obj.evented === false) return false;
    return true;
  }

  private resolvedColor(): string {
    const hex = this.gridColor.replace("#", "");
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex.slice(0, 6);
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    return `rgba(${r},${g},${b},${this.gridOpacity})`;
  }

  private getLayoutMetrics(width: number, height: number) {
    const margin = Math.min(
      this.gridMargin,
      Math.floor(width / 2),
      Math.floor(height / 2),
    );
    const innerW = Math.max(0, width - margin * 2);
    const innerH = Math.max(0, height - margin * 2);
    const columns = this.gridColumns;
    const rows = this.gridRows;

    const xs: number[] = [];
    const ys: number[] = [];

    if (columns > 0) {
      for (let i = 0; i <= columns; i++) {
        xs.push(margin + (innerW * i) / columns);
      }
    }
    if (rows > 0) {
      for (let i = 0; i <= rows; i++) {
        ys.push(margin + (innerH * i) / rows);
      }
    }

    return { margin, innerW, innerH, columns, rows, xs, ys };
  }

  /** Full-canvas layout grid (Figma-style columns / rows + margin). */
  private createLayoutSource(width: number, height: number): HTMLCanvasElement {
    const tile = document.createElement("canvas");
    tile.width = Math.max(1, Math.round(width));
    tile.height = Math.max(1, Math.round(height));
    const ctx = tile.getContext("2d");
    if (!ctx) return tile;

    const { margin, innerW, innerH, columns, rows, xs, ys } =
      this.getLayoutMetrics(tile.width, tile.height);
    const fill = this.resolvedColor();
    const line = fill.replace(
      /rgba\((\d+),(\d+),(\d+),([0-9.]+)\)/,
      (_, r, g, b, a) =>
        `rgba(${r},${g},${b},${Math.min(1, Number(a) * 1.6)})`,
    );

    // Column bands (zebra) — Figma-like.
    if (columns > 0 && innerW > 0) {
      const colW = innerW / columns;
      for (let i = 0; i < columns; i++) {
        if (i % 2 === 1) continue;
        ctx.fillStyle = fill;
        ctx.fillRect(margin + i * colW, margin, colW, innerH);
      }
    }

    // Row bands (lighter zebra).
    if (rows > 0 && innerH > 0) {
      const rowH = innerH / rows;
      for (let i = 0; i < rows; i++) {
        if (i % 2 === 1) continue;
        ctx.fillStyle = fill;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(margin, margin + i * rowH, innerW, rowH);
        ctx.globalAlpha = 1;
      }
    }

    // Division lines + margin frame.
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const x of xs) {
      ctx.moveTo(x + 0.5, margin);
      ctx.lineTo(x + 0.5, margin + innerH);
    }
    for (const y of ys) {
      ctx.moveTo(margin, y + 0.5);
      ctx.lineTo(margin + innerW, y + 0.5);
    }
    ctx.stroke();

    return tile;
  }

  private layoutCacheKey(width: number, height: number) {
    return [
      width,
      height,
      this.gridColumns,
      this.gridRows,
      this.gridMargin,
      this.gridColor,
      this.gridOpacity,
    ].join("|");
  }

  private getOrCreatePatternSource(width: number, height: number) {
    const key = this.layoutCacheKey(width, height);
    if (this.patternSource && this.patternKey === key) return this.patternSource;
    this.patternSource = this.createLayoutSource(width, height);
    this.patternKey = key;
    return this.patternSource;
  }

  private bindKeepOnTop() {
    if (this.keepOnTopBound) return;
    this.keepOnTopBound = true;
    this.canvas.on("object:added", this.onObjectAdded);
  }

  private unbindKeepOnTop() {
    if (!this.keepOnTopBound) return;
    this.keepOnTopBound = false;
    this.canvas.off("object:added", this.onObjectAdded);
  }

  private onObjectAdded = (e: { target?: FabricObject }) => {
    if (!this.isGridVisible || !this.gridOverlay) return;
    if (e.target === this.gridOverlay) return;
    // Coalesce during loadFromJSON — one re-stack per frame.
    if (this.frontRaf) return;
    this.frontRaf = requestAnimationFrame(() => {
      this.frontRaf = 0;
      if (!this.gridOverlay || !this.isGridVisible) return;
      this.canvas.bringObjectToFront(this.gridOverlay);
    });
  };

  /** Keep the overlay above slide content without rebuilding the pattern. */
  public bringToFront() {
    if (!this.gridOverlay || !this.isGridVisible) return;
    this.canvas.bringObjectToFront(this.gridOverlay);
  }

  private refreshGrid() {
    const { width, height } = this.getLogicalSize();
    if (this.gridColumns <= 0 && this.gridRows <= 0) {
      this.detachOverlay();
      this.canvas.requestRenderAll();
      return;
    }

    const source = this.getOrCreatePatternSource(width, height);
    const key = this.layoutCacheKey(width, height);

    // loadFromJSON wipes objects but leaves our ref — drop the stale handle.
    if (this.gridOverlay && !this.overlayOnCanvas()) {
      this.gridOverlay = null;
    }

    // Same slide size + settings: reuse overlay, only re-stack above content.
    if (
      this.gridOverlay &&
      this.patternKey === key &&
      this.gridOverlay.width === width &&
      this.gridOverlay.height === height
    ) {
      this.canvas.bringObjectToFront(this.gridOverlay);
      this.canvas.requestRenderAll();
      return;
    }

    this.detachOverlay();

    const pattern = new Pattern({
      source,
      repeat: "no-repeat",
    });

    this.gridOverlay = new Rect({
      left: 0,
      top: 0,
      width,
      height,
      fill: pattern,
      selectable: false,
      evented: false,
      excludeFromExport: true,
      objectCaching: false,
    });
    (this.gridOverlay as FabricObject & { swibpRole?: string }).swibpRole = "grid";

    this.canvas.add(this.gridOverlay);
    this.canvas.bringObjectToFront(this.gridOverlay);
    this.canvas.requestRenderAll();
  }

  private setupSmartGuides() {
    this.canvas.on("object:moving", (e) => {
      const obj = e.target;
      if (!obj || obj.excludeFromExport) return;
      if ((obj as FabricObject & { swibpRole?: string }).swibpRole === "split") return;

      const guidesActive = true;
      // Snap to layout lines whenever snap is on — grid visibility is only visual.
      const gridSnapActive = this.snapToGrid;

      if (!guidesActive && !gridSnapActive) {
        this.clearGuides();
        return;
      }

      this.clearGuides();
      this.snapWhileMoving(obj, guidesActive, gridSnapActive);
    });

    this.canvas.on("mouse:up", (e) => {
      const obj = e.target;
      if (
        obj &&
        obj.type === "image" &&
        this.snapToGrid &&
        (obj as FabricObject & { swibpRole?: string }).swibpRole !== "split"
      ) {
        this.snapImageFrameToGrid(obj);
      }
      this.clearGuides();
    });
    this.canvas.on("selection:cleared", () => this.clearGuides());
  }

  /** Pull image edges onto the nearest layout-grid lines (position + size). */
  private snapImageFrameToGrid(obj: FabricObject) {
    const { width, height, zoom } = this.getLogicalSize();
    const threshold = Math.max(this.snapThreshold / zoom, 10 / zoom);
    const { xs, ys } = this.getLayoutMetrics(width, height);
    if (xs.length === 0 && ys.length === 0) return;

    const bounds = this.getBounds(obj);
    const nearest = (value: number, lines: number[]) => {
      let best = value;
      let bestDist = threshold;
      for (const line of lines) {
        const d = Math.abs(value - line);
        if (d < bestDist) {
          bestDist = d;
          best = line;
        }
      }
      return best;
    };

    const left = nearest(bounds.left, xs);
    const right = nearest(bounds.right, xs);
    const top = nearest(bounds.top, ys);
    const bottom = nearest(bounds.bottom, ys);
    const nextW = Math.max(8, right - left);
    const nextH = Math.max(8, bottom - top);

    if (
      Math.abs(left - bounds.left) < 0.05 &&
      Math.abs(top - bounds.top) < 0.05 &&
      Math.abs(nextW - bounds.width) < 0.05 &&
      Math.abs(nextH - bounds.height) < 0.05
    ) {
      return;
    }

    const originX = obj.originX;
    const originY = obj.originY;
    const focus = cropFocusOf(obj);

    obj.set({
      originX: "center",
      originY: "center",
      left: left + nextW / 2,
      top: top + nextH / 2,
    });
    applyCoverFit(obj, nextW, nextH, { focus, zoom });
    if (originX !== "center" || originY !== "center") {
      obj.set({ originX, originY });
      obj.setPositionByOrigin(
        new Point(left + nextW / 2, top + nextH / 2),
        "center",
        "center" as const,
      );
      obj.setCoords();
    }
    this.canvas.requestRenderAll();
  }

  private snapWhileMoving(
    obj: FabricObject,
    guidesActive: boolean,
    gridSnapActive: boolean,
  ) {
    const { width, height, zoom } = this.getLogicalSize();
    const threshold = this.snapThreshold / zoom;
    let bounds = this.getBounds(obj);

    let nextCX = bounds.centerX;
    let nextCY = bounds.centerY;
    let snappedX = false;
    let snappedY = false;

    if (guidesActive) {
      const canvasCX = width / 2;
      const canvasCY = height / 2;

      if (Math.abs(bounds.centerX - canvasCX) < threshold) {
        nextCX = canvasCX;
        snappedX = true;
        this.drawVerticalGuide(canvasCX);
      }
      if (Math.abs(bounds.centerY - canvasCY) < threshold) {
        nextCY = canvasCY;
        snappedY = true;
        this.drawHorizontalGuide(canvasCY);
      }

      // Don't glue to slide edges once the object is leaving — blocks
      // smooth hand-off to a neighbor slide.
      const leavingX =
        bounds.centerX < -threshold || bounds.centerX > width + threshold;
      const leavingY =
        bounds.centerY < -threshold || bounds.centerY > height + threshold;

      if (!snappedX && !leavingX) {
        if (Math.abs(bounds.left) < threshold) {
          nextCX = bounds.width / 2;
          snappedX = true;
          this.drawVerticalGuide(0);
        } else if (Math.abs(bounds.right - width) < threshold) {
          nextCX = width - bounds.width / 2;
          snappedX = true;
          this.drawVerticalGuide(width);
        }
      }
      if (!snappedY && !leavingY) {
        if (Math.abs(bounds.top) < threshold) {
          nextCY = bounds.height / 2;
          snappedY = true;
          this.drawHorizontalGuide(0);
        } else if (Math.abs(bounds.bottom - height) < threshold) {
          nextCY = height - bounds.height / 2;
          snappedY = true;
          this.drawHorizontalGuide(height);
        }
      }

      const others = this.canvas
        .getObjects()
        .filter((o) => o !== obj && this.isSnapTarget(o));

      for (const other of others) {
        const o = this.getBounds(other);

        if (!snappedX) {
          if (Math.abs(bounds.centerX - o.centerX) < threshold) {
            nextCX = o.centerX;
            snappedX = true;
            this.drawVerticalGuide(o.centerX);
          } else if (Math.abs(bounds.left - o.left) < threshold) {
            nextCX = o.left + bounds.width / 2;
            snappedX = true;
            this.drawVerticalGuide(o.left);
          } else if (Math.abs(bounds.right - o.right) < threshold) {
            nextCX = o.right - bounds.width / 2;
            snappedX = true;
            this.drawVerticalGuide(o.right);
          } else if (Math.abs(bounds.left - o.right) < threshold) {
            nextCX = o.right + bounds.width / 2;
            snappedX = true;
            this.drawVerticalGuide(o.right);
          } else if (Math.abs(bounds.right - o.left) < threshold) {
            nextCX = o.left - bounds.width / 2;
            snappedX = true;
            this.drawVerticalGuide(o.left);
          }
        }

        if (!snappedY) {
          if (Math.abs(bounds.centerY - o.centerY) < threshold) {
            nextCY = o.centerY;
            snappedY = true;
            this.drawHorizontalGuide(o.centerY);
          } else if (Math.abs(bounds.top - o.top) < threshold) {
            nextCY = o.top + bounds.height / 2;
            snappedY = true;
            this.drawHorizontalGuide(o.top);
          } else if (Math.abs(bounds.bottom - o.bottom) < threshold) {
            nextCY = o.bottom - bounds.height / 2;
            snappedY = true;
            this.drawHorizontalGuide(o.bottom);
          } else if (Math.abs(bounds.top - o.bottom) < threshold) {
            nextCY = o.bottom + bounds.height / 2;
            snappedY = true;
            this.drawHorizontalGuide(o.bottom);
          } else if (Math.abs(bounds.bottom - o.top) < threshold) {
            nextCY = o.top - bounds.height / 2;
            snappedY = true;
            this.drawHorizontalGuide(o.top);
          }
        }
      }

      if (this.layoutManager?.getIsLayoutActive()) {
        const result = this.snapToLayoutFrames(
          obj,
          bounds,
          threshold,
          nextCX,
          nextCY,
          snappedX,
          snappedY,
        );
        nextCX = result.nextCX;
        nextCY = result.nextCY;
        snappedX = result.snappedX;
        snappedY = result.snappedY;
      }
    }

    const leavingForNeighbor =
      bounds.centerX < -threshold ||
      bounds.centerX > width + threshold ||
      bounds.centerY < -threshold ||
      bounds.centerY > height + threshold;

    if (gridSnapActive && !leavingForNeighbor) {
      bounds = {
        ...this.getBounds(obj),
        // Use tentative center if we already snapped via guides
        centerX: snappedX ? nextCX : this.getBounds(obj).centerX,
        centerY: snappedY ? nextCY : this.getBounds(obj).centerY,
      };
      // Recompute edges from tentative center
      bounds.left = nextCX - bounds.width / 2;
      bounds.right = nextCX + bounds.width / 2;
      bounds.top = nextCY - bounds.height / 2;
      bounds.bottom = nextCY + bounds.height / 2;
      bounds.centerX = nextCX;
      bounds.centerY = nextCY;

      if (!snappedX) {
        const { xs } = this.getLayoutMetrics(width, height);
        for (const lineX of xs) {
          if (Math.abs(bounds.left - lineX) < threshold) {
            nextCX = lineX + bounds.width / 2;
            snappedX = true;
            this.drawVerticalGuide(lineX);
            break;
          }
          if (Math.abs(bounds.centerX - lineX) < threshold) {
            nextCX = lineX;
            snappedX = true;
            this.drawVerticalGuide(lineX);
            break;
          }
          if (Math.abs(bounds.right - lineX) < threshold) {
            nextCX = lineX - bounds.width / 2;
            snappedX = true;
            this.drawVerticalGuide(lineX);
            break;
          }
        }
      }

      if (!snappedY) {
        const { ys } = this.getLayoutMetrics(width, height);
        for (const lineY of ys) {
          if (Math.abs(bounds.top - lineY) < threshold) {
            nextCY = lineY + bounds.height / 2;
            snappedY = true;
            this.drawHorizontalGuide(lineY);
            break;
          }
          if (Math.abs(bounds.centerY - lineY) < threshold) {
            nextCY = lineY;
            snappedY = true;
            this.drawHorizontalGuide(lineY);
            break;
          }
          if (Math.abs(bounds.bottom - lineY) < threshold) {
            nextCY = lineY - bounds.height / 2;
            snappedY = true;
            this.drawHorizontalGuide(lineY);
            break;
          }
        }
      }
    }

    if (snappedX || snappedY) {
      this.setCenter(obj, nextCX, nextCY);
    }

    this.canvas.requestRenderAll();
  }

  private snapToLayoutFrames(
    _obj: FabricObject,
    bounds: Bounds,
    threshold: number,
    nextCX: number,
    nextCY: number,
    snappedX: boolean,
    snappedY: boolean,
  ) {
    if (!this.layoutManager) {
      return { nextCX, nextCY, snappedX, snappedY };
    }

    for (const boundary of this.layoutManager.getSnapBoundaries()) {
      if (boundary.type === "vertical" && !snappedX) {
        if (Math.abs(bounds.left - boundary.x) < threshold) {
          nextCX = boundary.x + bounds.width / 2;
          snappedX = true;
          this.drawVerticalGuide(boundary.x);
        } else if (Math.abs(bounds.right - boundary.x) < threshold) {
          nextCX = boundary.x - bounds.width / 2;
          snappedX = true;
          this.drawVerticalGuide(boundary.x);
        } else if (Math.abs(bounds.centerX - boundary.x) < threshold) {
          nextCX = boundary.x;
          snappedX = true;
          this.drawVerticalGuide(boundary.x);
        }
      } else if (boundary.type === "horizontal" && !snappedY) {
        if (Math.abs(bounds.top - boundary.y) < threshold) {
          nextCY = boundary.y + bounds.height / 2;
          snappedY = true;
          this.drawHorizontalGuide(boundary.y);
        } else if (Math.abs(bounds.bottom - boundary.y) < threshold) {
          nextCY = boundary.y - bounds.height / 2;
          snappedY = true;
          this.drawHorizontalGuide(boundary.y);
        } else if (Math.abs(bounds.centerY - boundary.y) < threshold) {
          nextCY = boundary.y;
          snappedY = true;
          this.drawHorizontalGuide(boundary.y);
        }
      }
    }

    return { nextCX, nextCY, snappedX, snappedY };
  }

  private clearGuides() {
    if (this.guideLines.length === 0) return;
    this.guideLines.forEach((line) => this.canvas.remove(line));
    this.guideLines = [];
  }

  private guideStrokeWidth() {
    return 1 / (this.canvas.getZoom() || 1);
  }

  private drawVerticalGuide(x: number) {
    const { height } = this.getLogicalSize();
    const line = new Line([x, 0, x, height], {
      stroke: "#ef4444",
      strokeWidth: this.guideStrokeWidth(),
      selectable: false,
      evented: false,
      excludeFromExport: true,
      opacity: 0.9,
    });
    this.guideLines.push(line);
    this.canvas.add(line);
  }

  private drawHorizontalGuide(y: number) {
    const { width } = this.getLogicalSize();
    const line = new Line([0, y, width, y], {
      stroke: "#ef4444",
      strokeWidth: this.guideStrokeWidth(),
      selectable: false,
      evented: false,
      excludeFromExport: true,
      opacity: 0.9,
    });
    this.guideLines.push(line);
    this.canvas.add(line);
  }
}

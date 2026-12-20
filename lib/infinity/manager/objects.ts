import {
  Ellipse,
  FabricObject,
  Line,
  Polygon,
  Rect,
  Textbox,
  Triangle
} from "fabric";
import {
  applyFrameChrome,
  isInfinityFrame
} from "@/lib/infinity/frame-chrome";
import {
  applyFrameBackground,
  clearFrameBackgroundImage,
  type FrameBgMeta
} from "@/lib/infinity/frame-bg";
import {
  hydrateFrameClipsOnCanvas
} from "@/lib/infinity/frame-clip";
import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";
import {
  applyLineControls
} from "@/lib/infinity/line-controls";
import {
  applyObjectLock,
  isObjectLocked,
  syncActiveSelectionLock
} from "@/lib/infinity/object-lock";
import {
  assignObjectToFrame,
  ensureFrameObjectId,
  hydrateFrameMembership
} from "@/lib/infinity/frame-parent";
import {
  remeasureTextObjects
} from "@/lib/infinity/remeasure-text";
import {
  applyObjectFx,
  readObjectFx
} from "@/lib/infinity/object-fx";
import {
  FRAME_H,
  FRAME_W,
  type InfinityTool
} from "@/lib/infinity/types";
import {
  starPoints,
  type InfinityMeta
} from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";


export function addFrame(mgr: InfinityManager, left = 0, top = 0) {
    mgr.silent = true;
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
      ensureFrameObjectId(frame);
      applyFrameChrome(frame);
      applyObjectCachePolicy(frame);
      mgr.canvas.add(frame);
      hydrateFrameMembership(mgr.canvas);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.setActiveObject(frame);
      mgr.emitSelection();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function addSection(mgr: InfinityManager, left = 0, top = 0) {
    mgr.silent = true;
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
      mgr.canvas.add(section);
      mgr.canvas.setActiveObject(section);
      mgr.emitSelection();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function addShape(mgr: InfinityManager, tool: InfinityTool, left = 0, top = 0) {
    mgr.silent = true;
    try {
      const obj = mgr.createShape(tool, left, top);
      if (!obj) return;
      applyObjectCachePolicy(obj);
      mgr.canvas.add(obj);
      assignObjectToFrame(mgr.canvas.getObjects(), obj);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.setActiveObject(obj);
      mgr.emitSelection();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function addRect(mgr: InfinityManager, left = 0, top = 0) {
    mgr.addShape("rect", left, top);
  }


export function addText(mgr: InfinityManager, left = 0, top = 0, text = "Text") {
    mgr.silent = true;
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
      applyObjectCachePolicy(box);
      mgr.canvas.add(box);
      assignObjectToFrame(mgr.canvas.getObjects(), box);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.setActiveObject(box);
      mgr.emitSelection();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function updateActiveText(mgr: InfinityManager, partial: {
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
    const texts = mgr.canvas.getActiveObjects().filter(
      (obj) =>
        (obj.type === "textbox" || obj.type === "i-text" || obj.type === "text") &&
        !isObjectLocked(obj),
    );
    if (texts.length === 0) return;
    for (const obj of texts) obj.set(partial);
    remeasureTextObjects(texts);
    mgr.canvas.requestRenderAll();
    mgr.scheduleCommit();
    if (texts.length === 1) mgr.maybeOfferApplyAcrossSlides(texts[0]);
  }


/** Apply text style to every text object on the canvas (all slides). */
export function updateAllText(mgr: InfinityManager, partial: {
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
    const texts = mgr.canvas.getObjects().filter(
      (obj) =>
        obj.type === "textbox" || obj.type === "i-text" || obj.type === "text",
    );
    if (texts.length === 0) return;
    for (const obj of texts) obj.set(partial);
    remeasureTextObjects(texts);
    mgr.canvas.requestRenderAll();
    mgr.scheduleCommit();
  }


export function updateActiveFrameSize(mgr: InfinityManager, width: number, height: number) {
    const frames = mgr.canvas
      .getActiveObjects()
      .filter((obj) => isInfinityFrame(obj) && !isObjectLocked(obj));
    if (frames.length === 0) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const withBg: FrameBgMeta[] = [];
    for (const obj of frames) {
      obj.set({ width: w, height: h, scaleX: 1, scaleY: 1 });
      obj.setCoords();
      const frame = obj as FrameBgMeta;
      if (typeof frame.infinityFrameBgSrc === "string" && frame.infinityFrameBgSrc) {
        withBg.push(frame);
      }
    }
    hydrateFrameClipsOnCanvas(mgr.canvas);
    if (withBg.length > 0) {
      void Promise.all(withBg.map((frame) => applyFrameBackground(frame))).then(() => {
        mgr.canvas.requestRenderAll();
        mgr.commit();
        if (frames.length === 1) mgr.maybeOfferApplyAcrossSlides(frames[0]);
      });
      return;
    }
    mgr.canvas.requestRenderAll();
    mgr.commit();
    if (frames.length === 1) mgr.maybeOfferApplyAcrossSlides(frames[0]);
  }


export function updateActiveFrameStyle(mgr: InfinityManager, partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  }) {
    const frames = mgr.canvas
      .getActiveObjects()
      .filter((obj) => isInfinityFrame(obj) && !isObjectLocked(obj)) as FrameBgMeta[];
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
    mgr.canvas.requestRenderAll();
    mgr.scheduleCommit();
    if (frames.length === 1) mgr.maybeOfferApplyAcrossSlides(frames[0]);
  }


/** Apply frame fill/stroke to every slide frame. */
export function updateAllFramesStyle(mgr: InfinityManager, partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  }) {
    const frames = mgr.canvas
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
    mgr.canvas.requestRenderAll();
    mgr.scheduleCommit();
  }


/** Full-bleed photo fill on a frame (`infinityFrameBgSrc`). */
export async function setFrameBackgroundImage(mgr: InfinityManager, frame: FabricObject,
    src: string | null,): Promise<boolean> {
    if (!isInfinityFrame(frame)) return false;
    const bg = frame as FrameBgMeta;
    if (!src || !src.trim()) {
      clearFrameBackgroundImage(bg);
      await applyObjectFx(bg, readObjectFx(bg));
      mgr.canvas.requestRenderAll();
      mgr.commit();
      mgr.maybeOfferApplyAcrossSlides(bg);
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
    mgr.canvas.requestRenderAll();
    mgr.commit();
    mgr.maybeOfferApplyAcrossSlides(bg);
    return true;
  }


/** Full-bleed photo fill on the active frame (`infinityFrameBgSrc`). */
export async function setActiveFrameBackgroundImage(mgr: InfinityManager, src: string | null): Promise<boolean> {
    const obj = mgr.canvas.getActiveObject();
    if (!obj) return false;
    return mgr.setFrameBackgroundImage(obj, src);
  }


export function updateActiveObjectSize(mgr: InfinityManager, width: number, height: number) {
    const targets = mgr.canvas.getActiveObjects().filter(
      (obj) => !isInfinityFrame(obj) && !isObjectLocked(obj) && obj.type !== "line",
    );
    if (targets.length === 0) return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    for (const obj of targets) {
      if (obj.type === "ellipse") {
        obj.set({ rx: w / 2, ry: h / 2, scaleX: 1, scaleY: 1 });
      } else {
        obj.set({ width: w, height: h, scaleX: 1, scaleY: 1 });
      }
      obj.setCoords();
    }
    mgr.canvas.requestRenderAll();
    mgr.commit();
    if (targets.length === 1) mgr.maybeOfferApplyAcrossSlides(targets[0]);
  }


export function updateActiveShapeStyle(mgr: InfinityManager, partial: {
    fill?: string | null;
    stroke?: string | null;
    strokeWidth?: number;
    rx?: number;
    ry?: number;
  }) {
    if (mgr.getSelectionKind() !== "shape" && mgr.getSelectionKind() !== "path") {
      return;
    }
    const targets = mgr.canvas.getActiveObjects().filter((obj) => !isObjectLocked(obj));
    if (targets.length === 0) return;
    for (const obj of targets) {
      obj.set(partial);
      obj.setCoords();
    }
    mgr.canvas.requestRenderAll();
    mgr.scheduleCommit();
    if (targets.length === 1) mgr.maybeOfferApplyAcrossSlides(targets[0]);
  }


/** Shared fill / stroke / opacity for a mixed multi-selection. */
export function updateActiveSelectionStyle(mgr: InfinityManager, partial: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    opacity?: number;
  }) {
    const targets = mgr.canvas.getActiveObjects().filter((obj) => !isObjectLocked(obj));
    if (targets.length === 0) return;
    for (const obj of targets) {
      if (isInfinityFrame(obj) && typeof partial.fill === "string") {
        const frame = obj as FrameBgMeta;
        clearFrameBackgroundImage(frame);
        frame.infinityFrameBgColor = partial.fill;
      }
      obj.set(partial);
      obj.setCoords();
    }
    mgr.canvas.requestRenderAll();
    mgr.scheduleCommit();
  }


export function createShape(mgr: InfinityManager, tool: InfinityTool, left: number, top: number) {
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


export function isActiveObjectLocked(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return false;
    return active.every((obj) => isObjectLocked(obj));
  }


/** Pin/unpin selection — locks move, scale and rotate. */
export function toggleActiveObjectLock(mgr: InfinityManager): boolean | null {
    const members = expandLockMembers(mgr);
    if (members.length === 0) return null;
    const next = !members.every((obj) => isObjectLocked(obj));
    for (const obj of members) applyObjectLock(obj, next);
    syncActiveSelectionLock(mgr.canvas.getActiveObject(), mgr.canvas.getActiveObjects());
    mgr.canvas.requestRenderAll();
    mgr.commit();
    mgr.emitSelection();
    return next;
  }


function expandLockMembers(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return [];
    const groupIds = new Set(
      active
        .map((obj) => (obj as InfinityMeta).infinityGroupId)
        .filter((id): id is string => typeof id === "string" && Boolean(id.trim())),
    );
    if (groupIds.size === 0) return active;
    const members = new Set(active);
    for (const obj of mgr.canvas.getObjects()) {
      const id = (obj as InfinityMeta).infinityGroupId;
      if (id && groupIds.has(id)) members.add(obj);
    }
    return [...members];
  }

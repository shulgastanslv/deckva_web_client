import {
  ActiveSelection,
  FabricObject
} from "fabric";
import {
  canvasGroupId,
  canvasObjectId
} from "@/lib/keys";
import {
  isInfinityFrame
} from "@/lib/infinity/frame-chrome";
import {
  collapseSelectionToFrames,
  expandSelectionMembers,
  framesInSelection,
  objectGroupId
} from "@/lib/infinity/frame-selection";
import {
  isMediaObject,
  type MediaMeta
} from "@/lib/infinity/media-objects";
import type {
  InfinitySelectionKind
} from "@/lib/infinity/types";
import type {
  InfinityMeta
} from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { syncActiveSelectionLock } from "@/lib/infinity/object-lock";
import { objectSceneBox, type SceneBox } from "@/lib/infinity/frame-parent";


type CanvasWithSelector = InfinityManager["canvas"] & {
  _groupSelector?: {
    x: number;
    y: number;
    deltaX: number;
    deltaY: number;
  } | null;
};

export function readMarqueeBox(mgr: InfinityManager): SceneBox | null {
    const selector = (mgr.canvas as CanvasWithSelector)._groupSelector;
    if (!selector) return null;
    if (selector.deltaX === 0 && selector.deltaY === 0) return null;
    return {
      left: Math.min(selector.x, selector.x + selector.deltaX),
      top: Math.min(selector.y, selector.y + selector.deltaY),
      width: Math.abs(selector.deltaX),
      height: Math.abs(selector.deltaY),
    };
  }


function objectSelectionKind(obj: FabricObject): Exclude<InfinitySelectionKind, "none" | "multi"> {
    const meta = obj as InfinityMeta;
    if (isInfinityFrame(obj)) return "frame";
    const media = obj as MediaMeta;
    if (media.infinityMediaKind === "video" || meta.infinityKind === "video") {
      return "video";
    }
    if (media.infinityMediaKind === "audio" || meta.infinityKind === "audio") {
      return "audio";
    }
    if (obj.type === "textbox" || obj.type === "i-text" || obj.type === "text") {
      return "text";
    }
    if (obj.type === "image") return "image";
    if (obj.type === "path") return "path";
    return "shape";
  }


export function getSelectionKind(mgr: InfinityManager): InfinitySelectionKind {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return "none";
    const kinds = new Set(active.map((obj) => objectSelectionKind(obj)));
    if (kinds.size === 1) return [...kinds][0]!;
    return "multi";
  }


export function getActiveObject(mgr: InfinityManager) {
    return mgr.canvas.getActiveObject() ?? null;
  }


/** First real selected object — ActiveSelection wrappers are skipped. */
export function getPrimaryObject(mgr: InfinityManager) {
    return mgr.canvas.getActiveObjects()[0] ?? null;
  }


/** Stable id for publishing the current selection. */
export function ensureSelectionObjectId(mgr: InfinityManager): string | null {
    const obj = mgr.canvas.getActiveObject() as InfinityMeta | null;
    if (!obj) return null;
    const current =
      typeof obj.infinityObjectId === "string" ? obj.infinityObjectId.trim() : "";
    if (current) return current;
    const id = canvasObjectId();
    obj.infinityObjectId = id;
    mgr.scheduleCommit();
    return id;
  }


export function getActiveObjects(mgr: InfinityManager) {
    return mgr.canvas.getActiveObjects();
  }


export function ensureObjectId(mgr: InfinityManager, obj: FabricObject | null): string | null {
    if (!obj) return null;
    const meta = obj as InfinityMeta;
    const current =
      typeof meta.infinityObjectId === "string"
        ? meta.infinityObjectId.trim()
        : "";
    if (current) return current;
    const id = canvasObjectId();
    meta.infinityObjectId = id;
    mgr.scheduleCommit();
    return id;
  }


export function getObjects(mgr: InfinityManager) {
    return mgr.canvas.getObjects();
  }


export function listCanvasImages(mgr: InfinityManager): Array< {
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
    mgr.canvas.getObjects().forEach((obj, index) => {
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


export function clearSelection(mgr: InfinityManager) {
    if (mgr.disposed) return;
    mgr.canvas.discardActiveObject();
    mgr.canvas.requestRenderAll();
    mgr.emitSelection();
  }


export function selectObject(mgr: InfinityManager, obj: FabricObject) {
    if (mgr.disposed) return;
    mgr.canvas.setActiveObject(obj);
    mgr.canvas.requestRenderAll();
    mgr.emitSelection();
  }


export function selectAllFrames(mgr: InfinityManager) {
    if (mgr.disposed) return;
    const frames = mgr.canvas.getObjects().filter((obj) => isInfinityFrame(obj));
    const targets =
      frames.length > 0
        ? frames
        : mgr.canvas.getObjects().filter((obj) => obj.selectable !== false);
    mgr.setActiveObjects(targets);
  }


export function listSelectedFrameRects(mgr: InfinityManager): Array< {
    id: string;
    name: string;
    left: number;
    top: number;
    width: number;
    height: number;
  }> {
    const selected = new Set(framesInSelection(mgr.canvas.getActiveObjects()));
    if (selected.size === 0) return [];
    const frames: Array<{
      id: string;
      name: string;
      left: number;
      top: number;
      width: number;
      height: number;
    }> = [];
    for (const obj of mgr.canvas.getObjects()) {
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
      const box = objectSceneBox(obj);
      frames.push({
        id,
        name,
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
      });
    }
    return frames.sort((a, b) => {
      const top = a.top - b.top;
      if (Math.abs(top) > 8) return top;
      return a.left - b.left;
    });
  }


export function groupSelection(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length < 2) return;
    const members = expandSelectionMembers(active, mgr.canvas.getObjects());
    const groupId = canvasGroupId();
    for (const obj of members) {
      (obj as InfinityMeta).infinityGroupId = groupId;
    }
    mgr.setActiveObjects(
      collapseSelectionToFrames(members, mgr.canvas.getObjects()),
    );
    mgr.commit();
  }


export function ungroupSelection(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    const groupIds = new Set(
      active.map((obj) => objectGroupId(obj)).filter((id): id is string => Boolean(id)),
    );
    if (groupIds.size === 0) return;
    for (const obj of mgr.canvas.getObjects()) {
      const id = objectGroupId(obj);
      if (id && groupIds.has(id)) {
        delete (obj as InfinityMeta).infinityGroupId;
      }
    }
    mgr.canvas.requestRenderAll();
    mgr.commit();
    mgr.emitSelection();
  }


export function selectionIsGrouped(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return false;
    const ids = active.map((obj) => objectGroupId(obj));
    return ids.every((id) => Boolean(id)) && new Set(ids).size === 1;
  }


export function setActiveObjects(mgr: InfinityManager, objects: FabricObject[]) {
    if (objects.length === 0) {
      mgr.canvas.discardActiveObject();
    } else if (objects.length === 1) {
      mgr.canvas.setActiveObject(objects[0]!);
    } else {
      mgr.canvas.setActiveObject(new ActiveSelection(objects, { canvas: mgr.canvas }));
    }
    syncActiveSelectionLock(mgr.canvas.getActiveObject(), mgr.canvas.getActiveObjects());
    mgr.canvas.requestRenderAll();
    mgr.emitSelection();
  }


export function normalizeCurrentSelection(mgr: InfinityManager) {
    if (mgr.normalizingSelection || mgr.disposed) return;
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;

    const all = mgr.canvas.getObjects();
    const marquee = readMarqueeBox(mgr) ?? mgr.lastMarquee;
    const seeded =
      marquee && mgr.additiveSelectionBase?.length
        ? [...new Set([...mgr.additiveSelectionBase, ...active])]
        : active;
    let next = collapseSelectionToFrames(seeded, all, marquee);
    if (next.length === 0) {
      next = seeded.filter((obj) => isInfinityFrame(obj));
    }
    const groupIds = new Set(
      next.map((obj) => objectGroupId(obj)).filter((id): id is string => Boolean(id)),
    );
    if (groupIds.size > 0) {
      const grouped = all.filter((obj) => {
        const id = objectGroupId(obj);
        return Boolean(id && groupIds.has(id));
      });
      next = collapseSelectionToFrames(
        [...new Set([...next, ...grouped])],
        all,
        marquee,
      );
    }

    if (
      next.length === active.length &&
      next.every((obj) => active.includes(obj))
    ) {
      syncActiveSelectionLock(mgr.canvas.getActiveObject(), active);
      return;
    }
    mgr.normalizingSelection = true;
    try {
      mgr.setActiveObjects(next);
    } finally {
      mgr.normalizingSelection = false;
    }
  }


export function selectObjectAt(mgr: InfinityManager, index: number) {
    const obj = mgr.canvas.getObjects()[index];
    if (!obj) return;
    mgr.selectObject(obj);
  }

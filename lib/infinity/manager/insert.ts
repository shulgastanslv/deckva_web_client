import { FabricImage } from "fabric";

import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";
import { assignObjectToFrame } from "@/lib/infinity/frame-parent";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import type { InsertKind } from "@/lib/infinity/insert-spec";
import type { InfinityMeta } from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";

type InsertMeta = InfinityMeta & {
  infinityInsertKind?: InsertKind;
  infinityInsertSpec?: string;
};

function stamp(img: FabricImage, kind: InsertKind, spec: unknown) {
  const meta = img as unknown as InsertMeta;
  meta.infinityKind = kind;
  meta.infinityInsertKind = kind;
  meta.infinityInsertSpec = JSON.stringify(spec);
}

export async function addInsertImage(
  mgr: InfinityManager,
  dataUrl: string,
  left: number,
  top: number,
  kind: InsertKind,
  spec: unknown,
  maxWidth: number,
) {
  mgr.silent = true;
  try {
    const img = await FabricImage.fromURL(dataUrl);
    const width = Math.max(1, img.width ?? 1);
    if (width > maxWidth) img.scale(maxWidth / width);
    img.set({ left, top, selectable: true });
    stamp(img, kind, spec);
    applyObjectCachePolicy(img);
    mgr.canvas.add(img);
    assignObjectToFrame(mgr.canvas.getObjects(), img);
    hydrateFrameClipsOnCanvas(mgr.canvas);
    mgr.canvas.setActiveObject(img);
    mgr.emitSelection();
    mgr.canvas.requestRenderAll();
  } finally {
    mgr.silent = false;
  }
  mgr.commit();
}

export async function replaceInsertImage(
  mgr: InfinityManager,
  dataUrl: string,
  kind: InsertKind,
  spec: unknown,
) {
  const current = mgr.canvas.getActiveObject();
  if (!current || current.type !== "image") return false;
  const left = current.left ?? 0;
  const top = current.top ?? 0;
  const scaleX = current.scaleX ?? 1;
  const scaleY = current.scaleY ?? 1;
  const angle = current.angle ?? 0;
  mgr.silent = true;
  try {
    const img = await FabricImage.fromURL(dataUrl);
    img.set({ left, top, scaleX, scaleY, angle, selectable: true });
    stamp(img, kind, spec);
    applyObjectCachePolicy(img);
    const index = mgr.canvas.getObjects().indexOf(current);
    mgr.canvas.remove(current);
    mgr.canvas.insertAt(index < 0 ? mgr.canvas.getObjects().length : index, img);
    assignObjectToFrame(mgr.canvas.getObjects(), img);
    hydrateFrameClipsOnCanvas(mgr.canvas);
    mgr.canvas.setActiveObject(img);
    mgr.emitSelection();
    mgr.canvas.requestRenderAll();
  } finally {
    mgr.silent = false;
  }
  mgr.commit();
  return true;
}

export function readInsertEdit(mgr: InfinityManager): {
  kind: InsertKind;
  spec: unknown;
} | null {
  const obj = mgr.canvas.getActiveObject() as InsertMeta | undefined;
  if (!obj?.infinityInsertKind || !obj.infinityInsertSpec) return null;
  try {
    return {
      kind: obj.infinityInsertKind,
      spec: JSON.parse(obj.infinityInsertSpec) as unknown,
    };
  } catch {
    return null;
  }
}

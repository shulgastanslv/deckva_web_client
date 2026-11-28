import { Point, type Canvas, type FabricObject } from "fabric";

import { imageDragSource } from "@/lib/canvas/image-drag";
import { canFillShape } from "@/lib/canvas/objects";
import type { CanvasManager } from "@/lib/canvas/manager";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";

function clientToScene(canvas: Canvas, clientX: number, clientY: number) {
  const el = canvas.upperCanvasEl ?? canvas.getElement();
  const bounds = el.getBoundingClientRect();
  const px = clientX - bounds.left;
  const py = clientY - bounds.top;
  const vpt = canvas.viewportTransform;
  if (!vpt) {
    const zoom = canvas.getZoom() || 1;
    return { x: px / zoom, y: py / zoom };
  }
  const a = vpt[0] || 1;
  const b = vpt[1] || 0;
  const c = vpt[2] || 0;
  const d = vpt[3] || 1;
  const e = vpt[4] || 0;
  const f = vpt[5] || 0;
  const det = a * d - b * c || 1;
  return {
    x: (d * (px - e) - c * (py - f)) / det,
    y: (a * (py - f) - b * (px - e)) / det,
  };
}

function topObjectAt(canvas: Canvas, point: { x: number; y: number }) {
  const probe = new Point(point.x, point.y);
  const objects = canvas.getObjects();
  for (let index = objects.length - 1; index >= 0; index -= 1) {
    const obj = objects[index];
    if (!obj || obj.visible === false) continue;
    if (obj.containsPoint(probe)) return obj;
  }
  return null;
}

async function placeOne(manager: CanvasManager, source: string, clientX: number, clientY: number) {
  const point = clientToScene(manager.canvas, clientX, clientY);
  const target = topObjectAt(manager.canvas, point);
  const role = (target as (FabricObject & { swibpRole?: string }) | null)?.swibpRole;

  if (target && (role === "split" || canFillShape(target.type))) {
    await manager.objects.fillFrameWithImage(target, source);
    manager.commit();
    return;
  }

  await manager.objects.addImage(source, { x: point.x, y: point.y });
}

/** Drop library pictures or image files onto the open slide. */
export async function dropImagesOnCanvas(
  manager: CanvasManager,
  dataTransfer: DataTransfer,
  clientX: number,
  clientY: number,
): Promise<void> {
  const files = [...dataTransfer.files].filter((file) => file.type.startsWith("image/"));
  const dragged = imageDragSource();
  if (files.length === 0 && !dragged) return;

  const sources =
    files.length > 0
      ? await Promise.all(files.map((file) => fileToDataUrl(file)))
      : [dragged!];

  for (let index = 0; index < sources.length; index += 1) {
    const nudge = index * 16;
    await placeOne(manager, sources[index]!, clientX + nudge, clientY + nudge);
  }
}

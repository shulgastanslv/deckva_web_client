import type { Canvas } from "fabric";

import { type MediaMeta } from "@/lib/infinity/media-objects-meta";
import { createAudioFabricObject } from "@/lib/infinity/media-objects-audio";
import { createVideoFabricImage } from "@/lib/infinity/media-objects-video";

/** After loadFromJSON, re-bind video/audio elements from infinityMediaSrc. */
export async function hydrateMediaObjects(canvas: Canvas): Promise<void> {
  const objects = [...canvas.getObjects()];
  for (const obj of objects) {
    const meta = obj as MediaMeta;
    const kind = meta.infinityMediaKind;
    if (kind !== "video" && kind !== "audio") continue;
    const src =
      typeof meta.infinityMediaSrc === "string"
        ? meta.infinityMediaSrc.trim()
        : "";
    if (!src) continue;
    const left = obj.left ?? 0;
    const top = obj.top ?? 0;
    const index = canvas.getObjects().indexOf(obj);

    try {
      if (kind === "video") {
        const displayW = Math.max(1, (obj.width ?? 1) * (obj.scaleX ?? 1));
        const playable =
          src.startsWith("data:video/") || src.startsWith("blob:")
            ? src
            : (await import("@/lib/infinity/prepare-canvas-video")).canvasVideoFetchUrl(
                src,
              );
        const next = await createVideoFabricImage(playable, left, top);
        (next as MediaMeta).infinityMediaSrc = src;
        const nativeW = Math.max(1, next.width ?? 1);
        next.set({ scaleX: displayW / nativeW, scaleY: displayW / nativeW });
        const nextMeta = next as MediaMeta;
        nextMeta.infinityObjectId = meta.infinityObjectId;
        nextMeta.name = meta.name;
        canvas.remove(obj);
        canvas.insertAt(index >= 0 ? index : canvas.getObjects().length, next);
      } else {
        const label =
          typeof meta.name === "string" && meta.name.trim()
            ? meta.name.trim()
            : "Audio";
        const next = await createAudioFabricObject(src, left, top, label);
        const nextMeta = next as unknown as MediaMeta;
        nextMeta.infinityObjectId = meta.infinityObjectId;
        canvas.remove(obj);
        canvas.insertAt(index >= 0 ? index : canvas.getObjects().length, next);
      }
    } catch {
      // Keep placeholder if media cannot be restored.
    }
  }
}

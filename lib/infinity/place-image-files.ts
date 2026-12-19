import type { InfinityManager } from "@/lib/infinity/manager";
import { readImageFileAsDataUrl } from "@/lib/studio/replace-photo";

/** Place every selected image onto the canvas, stepping down-right. */
export async function placeImageFilesOnCanvas(
  manager: InfinityManager,
  files: FileList | File[],
  start: { left: number; top: number },
): Promise<number> {
  let placed = 0;
  let left = start.left;
  let top = start.top;
  for (const file of Array.from(files)) {
    if (!file.type.startsWith("image/")) continue;
    const dataUrl = await readImageFileAsDataUrl(file);
    await manager.addImageFromUrl(dataUrl, left, top);
    placed += 1;
    left += 40;
    top += 40;
  }
  return placed;
}

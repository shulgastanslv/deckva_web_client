import type { InfinityManager } from "@/lib/infinity/manager";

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
    const url = URL.createObjectURL(file);
    try {
      await manager.addImageFromUrl(url, left, top);
      placed += 1;
      left += 40;
      top += 40;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return placed;
}

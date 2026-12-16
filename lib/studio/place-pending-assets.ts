import { getMediaAssetsByIds } from "@/actions/assets";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
import type { InfinityManager } from "@/lib/infinity/manager";
import { FRAME_H, FRAME_W, type InfinityDocument } from "@/lib/infinity/types";
import { takePendingAssetIds } from "@/lib/studio/pending-assets";

/** Right edge of carousel frames — assets sit just past the last slide. */
export function pendingAssetsOrigin(doc: InfinityDocument): {
  left: number;
  top: number;
} {
  let maxRight = 0;
  for (const obj of doc.objects) {
    const kind = obj.infinityKind;
    const name = obj.name;
    const isFrame = kind === "frame" || name === "frame";
    if (!isFrame) continue;
    const left = typeof obj.left === "number" ? obj.left : 0;
    const width =
      typeof obj.width === "number" && obj.width > 0 ? obj.width : FRAME_W;
    maxRight = Math.max(maxRight, left + width);
  }
  return {
    left: maxRight > 0 ? maxRight + SLIDE_GAP : 0,
    top: 0,
  };
}

/**
 * Pull stashed DB asset ids and drop images on the board next to the carousel.
 */
export async function placePendingAssetsOnCanvas(
  manager: InfinityManager,
  canvasId: string,
  doc: InfinityDocument,
): Promise<number> {
  const ids = takePendingAssetIds(canvasId);
  if (ids.length === 0) return 0;

  const loaded = await getMediaAssetsByIds({ ids });
  if (!loaded.success || loaded.assets.length === 0) return 0;

  let { left, top } = pendingAssetsOrigin(doc);
  let placed = 0;

  for (const asset of loaded.assets) {
    await manager.addImageFromUrl(asset.dataUrl, left, top);
    left += Math.round(FRAME_W * 0.35);
    top += Math.round(FRAME_H * 0.08);
    placed += 1;
  }

  return placed;
}

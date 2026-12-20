import { getMediaAssetsByIds } from "@/actions/assets";
import { saveCanvas } from "@/actions/canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager";
import {
  clearPendingAssetIds,
  peekPendingAssetIds,
} from "@/lib/studio/pending-assets";
import { useInfinityStore } from "@/store/useInfinityStore";

/** Put attached photos on slide frames as full-bleed backgrounds, cycling if needed. */
export async function applyAssetUrlsAsBackgrounds(
  manager: InfinityManager,
  urls: string[],
): Promise<number> {
  const photos = urls.map((url) => url.trim()).filter(Boolean);
  if (photos.length === 0) return 0;

  const frames = manager
    .getObjects()
    .filter((obj) => isInfinityFrame(obj));
  if (frames.length === 0) return 0;

  let applied = 0;
  for (let i = 0; i < frames.length; i += 1) {
    const frame = frames[i]!;
    const src = photos[i % photos.length]!;
    const ok = await manager.setFrameBackgroundImage(frame, src);
    if (ok) applied += 1;
  }
  return applied;
}

/** After carousel generate: use stashed attach/library assets as slide backgrounds. */
export async function applyPendingAssetsAsBackgrounds(
  manager: InfinityManager,
  canvasId: string,
): Promise<number> {
  const ids = peekPendingAssetIds(canvasId);
  if (ids.length === 0) return 0;
  const loaded = await getMediaAssetsByIds({ ids });
  if (!loaded.success || loaded.assets.length === 0) return 0;
  // Public-work slides are style references. They must not become frame backgrounds.
  const photos = loaded.assets.filter(
    (asset) => !asset.tags.includes("reference"),
  );
  if (photos.length === 0) {
    clearPendingAssetIds();
    return 0;
  }
  const applied = await applyAssetUrlsAsBackgrounds(
    manager,
    photos.map((asset) => asset.dataUrl),
  );
  if (applied > 0) {
    clearPendingAssetIds();
    const store = useInfinityStore.getState();
    const canvasJSON = manager.snapshot();
    useInfinityStore.getState().setDocument(canvasJSON, false);
    await saveCanvas({
      id: canvasId,
      canvasJSON,
      title: store.canvasTitle,
      isPublic: store.isPublic,
    });
    useInfinityStore.getState().markClean();
  }
  return applied;
}

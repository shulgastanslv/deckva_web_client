import {
  findFrameBackgroundOffer,
  imageSrcOf,
} from "@/lib/infinity/frame-bg-offer";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";

export function emitFrameBgOffer(
  mgr: InfinityManager,
  payload: { frameId: string } | null,
) {
  for (const listener of mgr.frameBgOfferListeners) listener(payload);
}

export function maybeOfferFrameBackground(mgr: InfinityManager) {
  if (mgr.silent || mgr.disposed) return;
  const offer = findFrameBackgroundOffer(mgr.canvas);
  if (!offer) {
    mgr.frameBgOffer = null;
    mgr.emitFrameBgOffer(null);
    return;
  }
  if (mgr.dismissedFrameBgOffer === offer.frameId) {
    mgr.emitFrameBgOffer(null);
    return;
  }
  mgr.frameBgOffer = { frameId: offer.frameId };
  mgr.emitFrameBgOffer(mgr.frameBgOffer);
}

export function dismissFrameBackgroundOffer(mgr: InfinityManager) {
  if (mgr.frameBgOffer) {
    mgr.dismissedFrameBgOffer = mgr.frameBgOffer.frameId;
  }
  mgr.frameBgOffer = null;
  mgr.emitFrameBgOffer(null);
}

export async function acceptFrameBackgroundOffer(
  mgr: InfinityManager,
): Promise<boolean> {
  const offer = findFrameBackgroundOffer(mgr.canvas);
  if (!offer) {
    mgr.emitFrameBgOffer(null);
    return false;
  }
  const src = imageSrcOf(offer.image);
  if (!src) return false;
  const ok = await mgr.setFrameBackgroundImage(offer.frame, src);
  if (!ok) return false;
  mgr.silent = true;
  try {
    mgr.canvas.discardActiveObject();
    mgr.canvas.remove(offer.image);
    mgr.canvas.setActiveObject(offer.frame);
  } finally {
    mgr.silent = false;
  }
  mgr.frameBgOffer = null;
  mgr.dismissedFrameBgOffer = null;
  mgr.emitFrameBgOffer(null);
  mgr.emitSelection();
  mgr.commit();
  return true;
}

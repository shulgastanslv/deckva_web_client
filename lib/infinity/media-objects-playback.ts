import type { FabricObject } from "fabric";

import {
  getMediaElement,
  isMediaObject,
  type MediaMeta,
} from "@/lib/infinity/media-objects-meta";
import { syncAudioPlayerChrome } from "@/lib/infinity/media-objects-audio";

export function isMediaPlaying(obj: FabricObject | null | undefined): boolean {
  const el = getMediaElement(obj);
  return Boolean(el && !el.paused && !el.ended);
}

export function isMediaMuted(obj: FabricObject | null | undefined): boolean {
  const el = getMediaElement(obj);
  return Boolean(el?.muted || (el && el.volume === 0));
}

/** Play / pause the active video or audio object. */
export function toggleMediaPlayback(
  obj: FabricObject | null | undefined,
): boolean {
  if (!obj) return false;
  const meta = obj as MediaMeta;
  if (meta.infinityMediaKind !== "video" && meta.infinityMediaKind !== "audio") {
    return false;
  }
  const el = getMediaElement(obj);
  if (!el) return false;
  if (el.paused || el.ended) {
    if (el.ended) el.currentTime = 0;
    obj.objectCaching = false;
    void el.play().catch(() => {});
  } else {
    el.pause();
  }
  if (meta.infinityMediaKind === "audio") syncAudioPlayerChrome(obj);
  return true;
}

export function setMediaMuted(
  obj: FabricObject | null | undefined,
  muted: boolean,
): boolean {
  const el = getMediaElement(obj);
  if (!el) return false;
  el.muted = muted;
  return true;
}

export function downloadActiveMedia(
  obj: FabricObject | null | undefined,
): boolean {
  if (!obj || typeof document === "undefined") return false;
  const meta = obj as MediaMeta;
  const src =
    typeof meta.infinityMediaSrc === "string"
      ? meta.infinityMediaSrc.trim()
      : "";
  if (!src) return false;
  const a = document.createElement("a");
  a.href = src;
  a.download =
    (typeof meta.name === "string" && meta.name.trim()
      ? meta.name.trim()
      : meta.infinityMediaKind === "audio"
        ? "audio"
        : "video") + (meta.infinityMediaKind === "audio" ? ".mp3" : ".mp4");
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

/** @deprecated Prefer toggleMediaPlayback */
export function playActiveAudio(obj: FabricObject | null | undefined): boolean {
  return toggleMediaPlayback(obj);
}

import {
  FabricImage,
  Rect,
  FabricText,
  Group,
  type Canvas,
  type FabricObject,
} from "fabric";

export type MediaMeta = FabricObject & {
  infinityKind?: string;
  infinityMediaSrc?: string;
  infinityMediaKind?: "video" | "audio";
  infinityObjectId?: string;
  name?: string;
  /** Live media element bound to the canvas object (not serialized). */
  infinityMediaEl?: HTMLVideoElement | HTMLAudioElement | null;
  /** Audio player UI children (not serialized as custom props). */
  infinityAudioTimeText?: FabricText | null;
  infinityAudioPlayGlyph?: FabricText | null;
  infinityAudioWaveBars?: Rect[] | null;
};

const AUDIO_CARD_W = 360;
const AUDIO_CARD_H = 168;
const AUDIO_PAD = 14;
const WAVE_H = 88;
const WAVE_BARS = 64;

function isVideoEl(el: unknown): el is HTMLVideoElement {
  return (
    typeof HTMLVideoElement !== "undefined" && el instanceof HTMLVideoElement
  );
}

export function isMediaObject(
  obj: FabricObject | null | undefined,
): obj is MediaMeta {
  if (!obj) return false;
  const kind = (obj as MediaMeta).infinityMediaKind;
  return kind === "video" || kind === "audio";
}

export function getMediaElement(
  obj: FabricObject | null | undefined,
): HTMLVideoElement | HTMLAudioElement | null {
  if (!obj) return null;
  const meta = obj as MediaMeta;
  if (meta.infinityMediaEl) return meta.infinityMediaEl;
  if (meta.infinityMediaKind === "video") {
    const img = obj as FabricImage;
    const el = img.getElement?.();
    if (isVideoEl(el)) {
      meta.infinityMediaEl = el;
      return el;
    }
  }
  return null;
}

export function formatMediaClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const whole = Math.floor(seconds);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

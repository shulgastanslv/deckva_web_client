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

/** Deterministic fake peaks when decode fails. */
function syntheticPeaks(count: number, seed: string): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const out: number[] = [];
  for (let i = 0; i < count; i += 1) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const n = (h % 1000) / 1000;
    const envelope = 0.35 + 0.65 * Math.sin((i / count) * Math.PI);
    out.push(0.18 + envelope * (0.25 + n * 0.75));
  }
  return out;
}

async function extractAudioPeaks(
  url: string,
  count: number,
): Promise<number[]> {
  try {
    const res = await fetch(url);
    if (!res.ok) return syntheticPeaks(count, url);
    const buf = await res.arrayBuffer();
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return syntheticPeaks(count, url);
    const ctx = new Ctx();
    try {
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      const channel = decoded.getChannelData(0);
      const block = Math.max(1, Math.floor(channel.length / count));
      const peaks: number[] = [];
      for (let i = 0; i < count; i += 1) {
        let peak = 0;
        const start = i * block;
        const end = Math.min(channel.length, start + block);
        for (let j = start; j < end; j += 8) {
          const v = Math.abs(channel[j] ?? 0);
          if (v > peak) peak = v;
        }
        peaks.push(peak);
      }
      const max = Math.max(...peaks, 0.001);
      return peaks.map((p) => Math.max(0.12, p / max));
    } finally {
      void ctx.close();
    }
  } catch {
    return syntheticPeaks(count, url);
  }
}

function waitAudioMeta(audio: HTMLAudioElement): Promise<void> {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      audio.removeEventListener("loadedmetadata", done);
      audio.removeEventListener("error", done);
      resolve();
    };
    audio.addEventListener("loadedmetadata", done);
    audio.addEventListener("error", done);
    window.setTimeout(done, 2500);
  });
}

/** Keep video textures + audio player chrome in sync while on canvas. */
export function startVideoRenderLoop(
  canvas: Canvas,
  getActive: () => boolean,
): () => void {
  let raf = 0;
  const tick = () => {
    if (!getActive()) return;
    let needsPaint = false;
    for (const obj of canvas.getObjects()) {
      const meta = obj as MediaMeta;
      if (meta.infinityMediaKind === "video") {
        const img = obj as FabricImage;
        const el = meta.infinityMediaEl ?? img.getElement?.();
        if (isVideoEl(el) && !el.paused && !el.ended) {
          if (obj.objectCaching) obj.objectCaching = false;
          needsPaint = true;
        }
        continue;
      }
      if (meta.infinityMediaKind === "audio") {
        if (syncAudioPlayerChrome(obj)) needsPaint = true;
      }
    }
    if (needsPaint) canvas.requestRenderAll();
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/** Update play glyph + clock on the fabric audio card. */
export function syncAudioPlayerChrome(obj: FabricObject): boolean {
  const meta = obj as MediaMeta;
  if (meta.infinityMediaKind !== "audio") return false;
  const el = getMediaElement(obj);
  if (!el) return false;
  let dirty = false;
  const playing = !el.paused && !el.ended;
  const playGlyph = meta.infinityAudioPlayGlyph;
  if (playGlyph) {
    const next = playing ? "❚❚" : "▶";
    if (playGlyph.text !== next) {
      playGlyph.set({ text: next });
      dirty = true;
    }
  }
  const timeText = meta.infinityAudioTimeText;
  if (timeText) {
    const next = `${formatMediaClock(el.currentTime)} / ${formatMediaClock(el.duration || 0)}`;
    if (timeText.text !== next) {
      timeText.set({ text: next });
      dirty = true;
    }
  }
  const bars = meta.infinityAudioWaveBars;
  if (bars && bars.length > 0 && Number.isFinite(el.duration) && el.duration > 0) {
    const progress = Math.min(1, Math.max(0, el.currentTime / el.duration));
    const activeUntil = Math.floor(progress * bars.length);
    for (let i = 0; i < bars.length; i += 1) {
      const bar = bars[i]!;
      const fill = i <= activeUntil && playing ? "#171717" : "#A3A3A3";
      if (bar.fill !== fill) {
        bar.set({ fill });
        dirty = true;
      }
    }
  }
  return dirty;
}

export async function createVideoFabricImage(
  url: string,
  left: number,
  top: number,
): Promise<FabricImage> {
  const video = document.createElement("video");
  video.src = url;
  video.crossOrigin = "anonymous";
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");

  await new Promise<void>((resolve, reject) => {
    const onReady = () => {
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
      resolve();
    };
    const onError = () => {
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
      reject(new Error("video load failed"));
    };
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("error", onError);
    void video.load();
  });

  const nativeW = Math.max(1, video.videoWidth || 640);
  const nativeH = Math.max(1, video.videoHeight || 360);
  video.width = nativeW;
  video.height = nativeH;

  try {
    await video.play();
  } catch {
    // Autoplay may be blocked; still place the first frame.
  }

  const maxW = 480;
  const scale = Math.min(1, maxW / nativeW);

  const img = new FabricImage(video, {
    left,
    top,
    scaleX: scale,
    scaleY: scale,
    width: nativeW,
    height: nativeH,
    selectable: true,
    objectCaching: false,
  });
  const meta = img as MediaMeta;
  meta.infinityKind = "video";
  meta.infinityMediaSrc = url;
  meta.infinityMediaKind = "video";
  meta.infinityMediaEl = video;
  meta.name = "video";
  void nativeH;
  return img;
}

/**
 * Minimal white audio card: waveform well + play / mute glyphs + clock.
 * Matches the Lovart/Figma-style reference player on canvas.
 */
export async function createAudioFabricObject(
  url: string,
  left: number,
  top: number,
  label = "Audio",
): Promise<Group> {
  const audio = document.createElement("audio");
  audio.src = url;
  audio.preload = "auto";
  audio.loop = false;

  const peaksPromise = extractAudioPeaks(url, WAVE_BARS);
  await waitAudioMeta(audio);
  const peaks = await peaksPromise;

  const w = AUDIO_CARD_W;
  const h = AUDIO_CARD_H;
  const waveW = w - AUDIO_PAD * 2;
  const waveTop = AUDIO_PAD;
  const controlsTop = AUDIO_PAD + WAVE_H + 10;

  const bg = new Rect({
    width: w,
    height: h,
    rx: 18,
    ry: 18,
    fill: "#FFFFFF",
    stroke: "#E5E5E5",
    strokeWidth: 1,
    shadow: undefined,
  });

  const waveWell = new Rect({
    left: AUDIO_PAD,
    top: waveTop,
    width: waveW,
    height: WAVE_H,
    rx: 12,
    ry: 12,
    fill: "#F4F4F5",
    strokeWidth: 0,
  });

  const barGap = 2;
  const barW = Math.max(2, (waveW - 16 - (WAVE_BARS - 1) * barGap) / WAVE_BARS);
  const bars: Rect[] = [];
  const midY = waveTop + WAVE_H / 2;
  for (let i = 0; i < WAVE_BARS; i += 1) {
    const amp = peaks[i] ?? 0.3;
    const barH = Math.max(4, amp * (WAVE_H - 28));
    const bar = new Rect({
      left: AUDIO_PAD + 8 + i * (barW + barGap),
      top: midY - barH / 2,
      width: barW,
      height: barH,
      rx: 1,
      ry: 1,
      fill: "#A3A3A3",
      strokeWidth: 0,
    });
    bars.push(bar);
  }

  const playGlyph = new FabricText("▶", {
    left: 20,
    top: controlsTop + 2,
    fontSize: 16,
    fontFamily: "system-ui, sans-serif",
    fill: "#171717",
    fontWeight: 600,
  });

  const timeText = new FabricText(
    `${formatMediaClock(0)} / ${formatMediaClock(audio.duration || 0)}`,
    {
      left: w - AUDIO_PAD,
      top: controlsTop + 4,
      originX: "right",
      fontSize: 13,
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fill: "#737373",
      fontWeight: 400,
    },
  );

  const group = new Group(
    [bg, waveWell, ...bars, playGlyph, timeText],
    {
      left,
      top,
      selectable: true,
      objectCaching: false,
      subTargetCheck: false,
    },
  );

  const meta = group as unknown as MediaMeta;
  meta.infinityKind = "audio";
  meta.infinityMediaSrc = url;
  meta.infinityMediaKind = "audio";
  meta.infinityMediaEl = audio;
  meta.infinityAudioTimeText = timeText;
  meta.infinityAudioPlayGlyph = playGlyph;
  meta.infinityAudioWaveBars = bars;
  meta.name = label.replace(/\.[^.]+$/, "").slice(0, 48) || "audio";
  return group;
}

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
        const next = await createVideoFabricImage(src, left, top);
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

import type { FabricCanvasJSON } from "@/lib/types";
import { renderSlidesToImages } from "@/lib/export/carousel";
import {
  blendSecondsFor,
  drawTransitionFrame,
  totalTimelineSeconds,
  type SlideTransitionId,
} from "@/lib/export/video-transitions";

export type VideoExportFormat = "webm" | "gif";

export type VideoTimelineOptions = {
  title?: string;
  /** Hold time per slide in seconds (not including transition). */
  secondsPerSlide?: number;
  /** Transition duration in seconds between slides. */
  transitionSeconds?: number;
  /** Fallback transition when a gap is unset. */
  transition?: SlideTransitionId;
  /** Per-gap transitions between slide i and i+1. */
  gaps?: SlideTransitionId[];
  multiplier?: number;
  fps?: number;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
};

/** @deprecated Prefer totalTimelineSeconds from video-transitions. */
export function totalVideoSeconds(
  slideCount: number,
  secondsPerSlide: number,
  transitionSeconds: number,
  transition: SlideTransitionId,
  gaps: SlideTransitionId[] = [],
): number {
  return totalTimelineSeconds(
    slideCount,
    secondsPerSlide,
    transitionSeconds,
    gaps,
    transition,
  );
}

function slugify(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9а-яё]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "carousel"
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function blobFromDataUrl(dataUrl: string): Promise<ImageBitmap> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return createImageBitmap(blob);
}

function sleep(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = window.setTimeout(() => resolve(), ms);
    const onAbort = () => {
      window.clearTimeout(id);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function loadBitmaps(dataUrls: string[]): Promise<ImageBitmap[]> {
  const out: ImageBitmap[] = [];
  for (const url of dataUrls) out.push(await blobFromDataUrl(url));
  return out;
}

/** Play one timeline pass onto a canvas (preview or record). */
export async function playCarouselTimeline(
  bitmaps: ImageBitmap[],
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  options: {
    secondsPerSlide: number;
    transitionSeconds: number;
    transition: SlideTransitionId;
    gaps?: SlideTransitionId[];
    fps?: number;
    signal?: AbortSignal;
    onFrame?: (timeSec: number) => void;
  },
): Promise<void> {
  const fps = Math.max(12, Math.min(30, options.fps ?? 24));
  const frameMs = 1000 / fps;
  const hold = Math.max(0.4, options.secondsPerSlide);
  const gaps = options.gaps ?? [];
  let clock = 0;

  for (let i = 0; i < bitmaps.length; i++) {
    const current = bitmaps[i]!;
    const holdFrames = Math.max(1, Math.round(hold * fps));
    for (let f = 0; f < holdFrames; f++) {
      if (options.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, size.width, size.height);
      ctx.drawImage(current, 0, 0, size.width, size.height);
      options.onFrame?.(clock);
      clock += 1 / fps;
      await sleep(frameMs, options.signal);
    }

    if (i >= bitmaps.length - 1) continue;
    const gap = gaps[i] ?? options.transition;
    const xfade = blendSecondsFor(gap, options.transitionSeconds);
    if (xfade <= 0) continue;
    const next = bitmaps[i + 1]!;
    const xfadeFrames = Math.max(1, Math.round(xfade * fps));
    for (let f = 1; f <= xfadeFrames; f++) {
      if (options.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      drawTransitionFrame(
        ctx,
        current,
        next,
        f / xfadeFrames,
        size,
        gap,
      );
      options.onFrame?.(clock);
      clock += 1 / fps;
      await sleep(frameMs, options.signal);
    }
  }
}

/** Encode slide images as a looping WebM via MediaRecorder. */
export async function exportCarouselWebm(
  slides: Array<{ id: number; canvasJSON: FabricCanvasJSON }>,
  size: { width: number; height: number },
  options: VideoTimelineOptions = {},
): Promise<void> {
  const multiplier = options.multiplier ?? 1;
  const secondsPerSlide = Math.max(0.4, options.secondsPerSlide ?? 2);
  const transitionSeconds = Math.max(0, options.transitionSeconds ?? 0.45);
  const transition = options.transition ?? "fade";
  const gaps = options.gaps ?? [];
  const fps = options.fps ?? 24;

  const rendered = await renderSlidesToImages(slides, size, {
    format: "png",
    multiplier,
    onProgress: options.onProgress,
    signal: options.signal,
  });
  if (rendered.length === 0) throw new Error("Nothing to export");

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size.width * multiplier);
  canvas.height = Math.round(size.height * multiplier);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const stream = canvas.captureStream(fps);
  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : MediaRecorder.isTypeSupported("video/webm")
      ? "video/webm"
      : "";
  if (!mime) throw new Error("This browser can't record WebM video");

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 6_000_000,
  });
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
    recorder.onerror = () => reject(new Error("Video recording failed"));
  });

  const bitmaps = await loadBitmaps(rendered.map((r) => r.dataUrl));
  try {
    recorder.start(100);
    await playCarouselTimeline(bitmaps, ctx, {
      width: canvas.width,
      height: canvas.height,
    }, {
      secondsPerSlide,
      transitionSeconds,
      transition,
      gaps,
      fps,
      signal: options.signal,
    });
  } finally {
    bitmaps.forEach((b) => b.close());
  }

  recorder.stop();
  stream.getTracks().forEach((track) => track.stop());
  const blob = await done;
  downloadBlob(blob, `${slugify(options.title || "carousel")}.webm`);
}

/** Lightweight GIF89a encoder for solid-ish carousel frames (256-color). */
function encodeGif(
  frames: Array<{ width: number; height: number; rgba: Uint8ClampedArray; delayCs: number }>,
): Blob {
  const w = frames[0]!.width;
  const h = frames[0]!.height;
  const palette = buildPalette(frames[0]!.rgba, 256);
  const parts: number[] = [];
  const push = (...bytes: number[]) => parts.push(...bytes);
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) push(s.charCodeAt(i));
  };

  pushStr("GIF89a");
  push(w & 255, w >> 8, h & 255, h >> 8, 0xf7, 0, 0);
  for (let i = 0; i < 256; i++) {
    const c = palette[i] || [0, 0, 0];
    push(c[0], c[1], c[2]);
  }
  push(0x21, 0xff, 0x0b);
  pushStr("NETSCAPE2.0");
  push(0x03, 0x01, 0xff, 0xff, 0x00);

  for (const frame of frames) {
    const delayCs = Math.max(2, frame.delayCs);
    push(0x21, 0xf9, 0x04, 0x04, delayCs & 255, delayCs >> 8, 0, 0);
    push(0x2c, 0, 0, 0, 0, w & 255, w >> 8, h & 255, h >> 8, 0);
    const indexes = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < indexes.length; i++, p += 4) {
      indexes[i] = nearestColor(
        palette,
        frame.rgba[p]!,
        frame.rgba[p + 1]!,
        frame.rgba[p + 2]!,
      );
    }
    const lzw = lzwEncode(indexes, 8);
    push(8);
    for (let i = 0; i < lzw.length; i += 255) {
      const chunk = lzw.subarray(i, i + 255);
      push(chunk.length);
      for (let j = 0; j < chunk.length; j++) push(chunk[j]!);
    }
    push(0);
  }
  push(0x3b);
  return new Blob([Uint8Array.from(parts)], { type: "image/gif" });
}

function buildPalette(rgba: Uint8ClampedArray, size: number): Array<[number, number, number]> {
  const samples: Array<[number, number, number]> = [];
  const step = Math.max(4, Math.floor(rgba.length / 4 / 4000) * 4);
  for (let i = 0; i < rgba.length; i += step) {
    samples.push([rgba[i]!, rgba[i + 1]!, rgba[i + 2]!]);
  }
  const out: Array<[number, number, number]> = [[0, 0, 0]];
  for (const sample of samples) {
    if (out.length >= size) break;
    if (
      !out.some(
        (c) =>
          Math.abs(c[0] - sample[0]) +
            Math.abs(c[1] - sample[1]) +
            Math.abs(c[2] - sample[2]) <
          24,
      )
    ) {
      out.push(sample);
    }
  }
  while (out.length < size) out.push([0, 0, 0]);
  return out;
}

function nearestColor(
  palette: Array<[number, number, number]>,
  r: number,
  g: number,
  b: number,
): number {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const c = palette[i]!;
    const d =
      (c[0] - r) * (c[0] - r) +
      (c[1] - g) * (c[1] - g) +
      (c[2] - b) * (c[2] - b);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

function lzwEncode(indexes: Uint8Array, minCodeSize: number): Uint8Array {
  const clear = 1 << minCodeSize;
  const end = clear + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = end + 1;
  const dict = new Map<string, number>();
  const out: number[] = [];
  let buffer = 0;
  let bits = 0;

  const write = (code: number) => {
    buffer |= code << bits;
    bits += codeSize;
    while (bits >= 8) {
      out.push(buffer & 255);
      buffer >>= 8;
      bits -= 8;
    }
  };

  const reset = () => {
    dict.clear();
    codeSize = minCodeSize + 1;
    nextCode = end + 1;
  };

  write(clear);
  reset();
  let w = String(indexes[0]!);
  for (let i = 1; i < indexes.length; i++) {
    const k = String(indexes[i]!);
    const wk = `${w},${k}`;
    if (dict.has(wk)) {
      w = wk;
      continue;
    }
    const code = w.includes(",") ? dict.get(w)! : Number(w);
    write(code);
    if (nextCode < 4096) {
      dict.set(wk, nextCode++);
      if (nextCode === 1 << codeSize && codeSize < 12) codeSize++;
    } else {
      write(clear);
      reset();
    }
    w = k;
  }
  write(w.includes(",") ? dict.get(w)! : Number(w));
  write(end);
  if (bits > 0) out.push(buffer & 255);
  return Uint8Array.from(out);
}

export async function exportCarouselGif(
  slides: Array<{ id: number; canvasJSON: FabricCanvasJSON }>,
  size: { width: number; height: number },
  options: VideoTimelineOptions = {},
): Promise<void> {
  const scale = Math.min(1, options.multiplier ?? 0.5);
  const target = {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
  const secondsPerSlide = Math.max(0.4, options.secondsPerSlide ?? 2);
  const transitionSeconds = Math.max(0, options.transitionSeconds ?? 0.45);
  const transition = options.transition ?? "fade";
  const gaps = options.gaps ?? [];
  // GIF stays light: ~8fps during motion, longer delay on holds.
  const motionFps = 8;

  const rendered = await renderSlidesToImages(slides, size, {
    format: "png",
    multiplier: scale,
    onProgress: options.onProgress,
    signal: options.signal,
  });
  if (rendered.length === 0) throw new Error("Nothing to export");

  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const bitmaps = await loadBitmaps(rendered.map((r) => r.dataUrl));
  const frames: Array<{
    width: number;
    height: number;
    rgba: Uint8ClampedArray;
    delayCs: number;
  }> = [];

  const pushFrame = (delayCs: number) => {
    const image = ctx.getImageData(0, 0, target.width, target.height);
    frames.push({
      width: target.width,
      height: target.height,
      rgba: image.data,
      delayCs,
    });
  };

  try {
    const holdCs = Math.max(20, Math.round(secondsPerSlide * 100));

    for (let i = 0; i < bitmaps.length; i++) {
      if (options.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, target.width, target.height);
      ctx.drawImage(bitmaps[i]!, 0, 0, target.width, target.height);
      pushFrame(holdCs);

      if (i >= bitmaps.length - 1) continue;
      const gap = gaps[i] ?? transition;
      const xfade = blendSecondsFor(gap, transitionSeconds);
      const xfadeFrames =
        xfade > 0 ? Math.max(2, Math.round(xfade * motionFps)) : 0;
      if (xfadeFrames === 0) continue;
      const xfadeDelay = Math.max(2, Math.round((xfade * 100) / xfadeFrames));
      for (let f = 1; f <= xfadeFrames; f++) {
        drawTransitionFrame(
          ctx,
          bitmaps[i]!,
          bitmaps[i + 1]!,
          f / xfadeFrames,
          target,
          gap,
        );
        pushFrame(xfadeDelay);
      }
    }
  } finally {
    bitmaps.forEach((b) => b.close());
  }

  const blob = encodeGif(frames);
  downloadBlob(blob, `${slugify(options.title || "carousel")}.gif`);
}

import { BAYER8, clamp, clamp01 } from "./helpers";
import { drawCover, THUMB_H, THUMB_W, type FrameSource } from "./filmstrip";
import type { VideoChapter } from "./types";

export function paintFilmstripCanvas(
  canvas: HTMLCanvasElement,
  frames: FrameSource[],
  duration: number,
  currentTime: number,
  sortedChapters: VideoChapter[],
) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = 38;
  if (w <= 0) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  if (frames.length > 0) {
    const tileW = w / frames.length;
    for (let i = 0; i < frames.length; i++) {
      drawCover(ctx, frames[i], i * tileW, 0, tileW + 0.6, h);
    }
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(0,0,0,0.22)");
    grad.addColorStop(0.5, "rgba(0,0,0,0.04)");
    grad.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = "rgba(24, 24, 27, 0.9)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    for (let y = 3; y < h - 2; y += 4) {
      for (let x = 2; x < w - 2; x += 4) {
        const b = BAYER8[(((y >> 2) & 7) << 3) | ((x >> 2) & 7)];
        if (b < 0.35 + 0.25 * Math.sin(x * 0.03)) ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
  }

  const ratio = duration > 0 ? clamp01(currentTime / duration) : 0;
  const playedX = ratio * w;
  if (playedX < w) {
    ctx.fillStyle = "rgba(9, 9, 11, 0.44)";
    ctx.fillRect(playedX, 0, w - playedX, h);
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.fillRect(Math.max(0, playedX - 1), 0, 2, h);

  if (duration > 0 && sortedChapters.length > 1) {
    ctx.fillStyle = "rgba(9, 9, 11, 0.92)";
    for (let i = 1; i < sortedChapters.length; i++) {
      const cx = clamp01(sortedChapters[i].time / duration) * w;
      ctx.fillRect(Math.round(cx) - 1, 0, 2, h);
    }
  }
}

export function paintLoupeCanvas(
  canvas: HTMLCanvasElement,
  frames: FrameSource[],
  ratio: number,
  video: HTMLVideoElement | null,
) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(THUMB_W * dpr) || canvas.height !== Math.round(THUMB_H * dpr)) {
    canvas.width = Math.round(THUMB_W * dpr);
    canvas.height = Math.round(THUMB_H * dpr);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, THUMB_W, THUMB_H);

  if (frames.length > 0) {
    const idx = clamp(Math.round(ratio * (frames.length - 1)), 0, frames.length - 1);
    drawCover(ctx, frames[idx], 0, 0, THUMB_W, THUMB_H);
  } else if (video && video.readyState >= 2) {
    try {
      ctx.drawImage(video, 0, 0, THUMB_W, THUMB_H);
    } catch {
      // Non-CORS video: keep sleek dark still frame
    }
  }
}

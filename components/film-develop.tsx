"use client";

/* ─────────────────────────────────────────────────────────
 * FILM DEVELOP: the image comes up like a print in the tray
 *
 * While your generation runs, the well is a developing tray:
 * soft colour drifting in it, or, if your API streams a low-
 * resolution preview, that preview held deep in blur and
 * clearing as your progress rises. When the final image has
 * loaded, it develops: a soft field of its own colours, then
 * pools of focus open through it on an organic front until the
 * whole print is sharp. Works with any image host, no CORS.
 * ───────────────────────────────────────────────────────── */

import * as React from "react";
import { clamp01, drawFitted, hash2, noise2 } from "./image-grains";
import { Announce, ErrorFace, ProgressTag, frameClass, useArrival, useReducedMotion, useWaitCanvas, type RevealProps, type WaitPainter } from "./image-arrival";

export type { GenerationStatus, RevealLabels } from "./image-arrival";
export interface FilmDevelopProps extends RevealProps {
  /** A low-resolution preview your API streams while it works (a data URL or a URL). Shown deep in blur, clearing with progress. */
  preview?: string;
}

const DEVELOP = 1700;
const COLS = 64;
const ROWS = 80;

/** How developed a point is at time p: an organic front, the middle first, with a soft edge. */
function clarity(nx: number, ny: number, n: number, p: number) {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const dist = Math.min(1, Math.hypot(nx - 0.5, ny - 0.46) * 1.38);
  const threshold = Math.min(0.78, Math.max(0.04, dist * 0.34 + n * 0.46));
  const raw = clamp01((p - (threshold - 0.077)) / 0.22);
  return raw * raw * (3 - 2 * raw);
}

/* The wait: developer washing over the paper. The liquid moves in slow warm bands that fold over one another
 * (stripes bent by a field of noise that drifts, and bent again by itself), with a soft sheen along each crest,
 * like light on moving liquid. Worked out on a small grid and stretched, so it stays silky and costs little. */
const LATTICE = 64;
const lattice = (() => {
  const v = new Float32Array(LATTICE * LATTICE);
  for (let y = 0; y < LATTICE; y++) for (let x = 0; x < LATTICE; x++) v[y * LATTICE + x] = hash2(x, y);
  return v;
})();
function smoothNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = x - xi;
  const v = y - yi;
  const su = u * u * (3 - 2 * u);
  const sv = v * v * (3 - 2 * v);
  const x0 = ((xi % LATTICE) + LATTICE) % LATTICE;
  const y0 = ((yi % LATTICE) + LATTICE) % LATTICE;
  const x1 = (x0 + 1) % LATTICE;
  const y1 = (y0 + 1) % LATTICE;
  const a = lattice[y0 * LATTICE + x0];
  const b = lattice[y0 * LATTICE + x1];
  const c = lattice[y1 * LATTICE + x0];
  const d = lattice[y1 * LATTICE + x1];
  return a + (b - a) * su + (c + (d - c) * su - (a + (b - a) * su)) * sv;
}
const fbm = (x: number, y: number) => smoothNoise(x, y) * 0.66 + smoothNoise(x * 2.1 + 7.3, y * 2.1 + 1.7) * 0.34;

const developerFlow: WaitPainter = ({ ctx, w, h, colour }) => {
  const low = colour("var(--chart-2)");
  const high = colour("var(--chart-5)");
  const base = colour("var(--muted)");
  const lightPage = base[0] * 0.299 + base[1] * 0.587 + base[2] * 0.114 > 128;
  // Shadows sink into a deep copper (darkened amber alone turns olive).
  const shadow = [low[0] * 0.38, low[1] * 0.3, low[2] * 0.28];
  const cols = 72;
  const rows = Math.max(16, Math.round((cols * h) / w));
  const grid = document.createElement("canvas");
  grid.width = cols;
  grid.height = rows;
  const gctx = grid.getContext("2d");
  const img = gctx?.createImageData(cols, rows) ?? null;
  const height = new Float32Array(cols * rows);
  const aspect = h / w;
  // One light from the upper left; the half-way vector gives the sheen on each fold.
  const L = [-0.45, -0.62, 0.64];
  const ln = Math.hypot(L[0], L[1], L[2]);
  const lx = L[0] / ln, ly = L[1] / ln, lz = L[2] / ln;
  const hn = Math.hypot(lx, ly, lz + 1);
  const hx = lx / hn, hy = ly / hn, hz = (lz + 1) / hn;
  return (t) => {
    if (!gctx || !img) return;
    // The surface: a few broad folds, bent by a slow drifting field.
    for (let y = 0; y < rows; y++) {
      const v = (y / rows) * aspect;
      for (let x = 0; x < cols; x++) {
        const u = x / cols;
        const a = fbm(u * 0.9 + t * 0.055, v * 0.9 - t * 0.025);
        const b = fbm(u * 0.9 + 5.2 - t * 0.035, v * 0.9 + 1.3 + t * 0.05);
        const f = fbm(u * 1.15 + a * 1.1, v * 1.15 + b * 1.1 + t * 0.03);
        height[y * cols + x] = 0.5 + 0.5 * Math.sin((u * 0.35 + v * 0.7 + f * 1.6 + t * 0.08) * Math.PI * 2);
      }
    }
    const d = img.data;
    const steep = 5.5;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const hgt = height[i];
        const dx = height[y * cols + Math.min(cols - 1, x + 1)] - height[y * cols + Math.max(0, x - 1)];
        const dy = height[Math.min(rows - 1, y + 1) * cols + x] - height[Math.max(0, y - 1) * cols + x];
        let nx = -dx * steep, ny = -dy * steep, nz = 1;
        const nl = Math.hypot(nx, ny, nz);
        nx /= nl; ny /= nl; nz /= nl;
        const diffuse = Math.max(0, nx * lx + ny * ly + nz * lz);
        const spec = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 48) * 0.55;
        const lit = Math.min(1, (lightPage ? 0.42 : 0.18) + 0.85 * diffuse);
        const k = i * 4;
        for (let c = 0; c < 3; c++) {
          const body = (low[c] + (high[c] - low[c]) * hgt) * 0.85 + base[c] * 0.15;
          const shaded = shadow[c] + (body - shadow[c]) * lit;
          d[k + c] = Math.min(255, shaded + (255 - shaded) * spec);
        }
        d[k + 3] = 255;
      }
    gctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(grid, 0, 0, w, h);
  };
};

export function FilmDevelop({ src, preview, status, progress, alt, crossOrigin, onReady, onRetry, labels, className }: FilmDevelopProps) {
  const reduced = useReducedMotion();
  const { phase, onLoad, onError, imageRef, finish } = useArrival(src, status, onReady);
  const figure = React.useRef<HTMLElement>(null);
  const image = React.useRef<HTMLImageElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const revealing = phase === "revealing";
  const tray = useWaitCanvas(phase === "waiting" && !preview, reduced, figure, developerFlow);

  React.useLayoutEffect(() => {
    if (!revealing) return;
    const el = canvas.current;
    const box = figure.current;
    const img = image.current;
    if (reduced || !el || !box || !img) {
      const id = window.setTimeout(finish, 0);
      return () => window.clearTimeout(id);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = box.clientWidth;
    const h = box.clientHeight;
    const W = Math.round(w * dpr);
    const H = Math.round(h * dpr);
    el.width = W;
    el.height = H;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const fit = getComputedStyle(img).objectFit || "cover";
    const at = (cw: number, ch: number) => {
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const cx = c.getContext("2d");
      if (cx) drawFitted(cx, img, img.naturalWidth, img.naturalHeight, 0, 0, cw, ch, fit);
      return c;
    };
    // A soft field of the image's own colours (upscaling a tiny copy blurs it for free), a finer one, and the sharp print.
    const soft = at(14, Math.max(4, Math.round((14 * h) / w)));
    const finer = at(44, Math.max(8, Math.round((44 * h) / w)));
    const sharp = at(W, H);
    const field = new Float32Array(COLS * ROWS);
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) field[y * COLS + x] = noise2((x / COLS) * 3.2 + 7.1, (y / ROWS) * 4 + 3.3) * 0.68 + noise2((x / COLS) * 8.4 + 11.3, (y / ROWS) * 10.2 + 5.7) * 0.32;
    const mask = document.createElement("canvas");
    mask.width = COLS;
    mask.height = ROWS;
    const mctx = mask.getContext("2d");
    const maskData = new ImageData(COLS, ROWS);
    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const octx = out.getContext("2d");
    if (!mctx || !octx) return;

    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = clamp01((now - start) / DEVELOP);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.globalAlpha = 1;
      ctx.drawImage(soft, 0, 0, W, H);
      if (p > 0.12) {
        ctx.globalAlpha = clamp01((p - 0.12) / 0.4);
        ctx.drawImage(finer, 0, 0, W, H);
        ctx.globalAlpha = 1;
      }
      const d = maskData.data;
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const i = y * COLS + x;
          d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255;
          d[i * 4 + 3] = Math.round(clarity(x / (COLS - 1), y / (ROWS - 1), field[i], p) * 255);
        }
      mctx.putImageData(maskData, 0, 0);
      octx.globalCompositeOperation = "copy";
      octx.drawImage(sharp, 0, 0);
      octx.globalCompositeOperation = "destination-in";
      octx.imageSmoothingEnabled = true;
      octx.drawImage(mask, 0, 0, W, H);
      ctx.drawImage(out, 0, 0);
      if (p < 1) frame = requestAnimationFrame(step);
      else finish();
    };
    // Paint the first frame now, before the browser paints, so the hand-over from the wait never shows an empty frame.
    step(start);
    return () => cancelAnimationFrame(frame);
  }, [revealing, reduced, finish]);

  const waiting = phase === "waiting";
  const blur = 22 - 12 * clamp01(progress ?? 0);
  return (
    <figure ref={figure} className={frameClass(className)} aria-busy={waiting}>
      {waiting && !preview && (
        <canvas ref={tray} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      )}
      {waiting && preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full scale-110 object-cover"
          style={{ filter: `blur(${blur}px) saturate(0.85)`, transition: "filter 600ms ease-out" }}
        />
      )}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={(el) => {
            image.current = el;
            imageRef(el);
          }}
          key={src}
          src={src}
          alt={alt}
          crossOrigin={crossOrigin}
          onLoad={onLoad}
          onError={onError}
          draggable={false}
          className="absolute inset-0 size-full object-cover"
          style={{ opacity: phase === "shown" ? 1 : 0 }}
        />
      )}
      {revealing && <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />}
      {waiting && <ProgressTag progress={progress} label={labels?.generating ?? "Developing"} />}
      {phase === "error" && <ErrorFace labels={labels} onRetry={onRetry} />}
      <Announce phase={phase} labels={labels} />
    </figure>
  );
}

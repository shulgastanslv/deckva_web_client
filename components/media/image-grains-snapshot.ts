import {
  hash2,
  move,
  noise2,
  releaseAt,
  type GrainStyle,
} from "@/components/media/image-grains-math";
import {
  drawFitted,
  elementPalette,
  findMedia,
  naturalSize,
  roundedPath,
} from "@/components/media/image-grains-media";

export interface Snapshot {
  w: number;
  h: number;
  radius: number;
  /** The element's picture at device resolution, rounded like the element; null when it couldn't be read. */
  sharp: HTMLCanvasElement | null;
  /** Colours per grain cell, row by row, or null to use the palette. */
  cells: Uint8ClampedArray | null;
  palette: [number, number, number][];
  cols: number;
  rows: number;
  step: number;
}

const MAX_GRAINS = 7000;

export function gridFor(w: number, h: number, minStep = 3) {
  const step = Math.max(minStep, Math.sqrt((w * h) / MAX_GRAINS));
  return { step, cols: Math.max(4, Math.round(w / step)), rows: Math.max(2, Math.round(h / step)) };
}

/** Reads an element into grains: its picture's real colours where it can, its own colours where it can't. */
export function snapshot(el: HTMLElement, dpr = Math.min(window.devicePixelRatio || 1, 2)): Snapshot {
  const rect = el.getBoundingClientRect();
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  const { step, cols, rows } = gridFor(w, h, h < 90 ? 2.5 : 3);
  const palette = elementPalette(el);
  const media = findMedia(el);
  const shot: Snapshot = { w, h, radius, sharp: null, cells: null, palette, cols, rows, step };
  if (!media) return shot;
  // A thumbnail inside a row isn't the row: only a picture that fills most of the element is drawn from its pixels.
  const area = media.getBoundingClientRect();
  if (area.width * area.height < w * h * 0.6) return shot;
  const [iw, ih] = naturalSize(media);
  if (!iw || !ih) return shot;

  const sharp = document.createElement("canvas");
  sharp.width = Math.round(w * dpr);
  sharp.height = Math.round(h * dpr);
  const ctx = sharp.getContext("2d");
  if (!ctx) return shot;
  ctx.scale(dpr, dpr);
  roundedPath(ctx, 0, 0, w, h, radius);
  ctx.clip();
  const [r, g, b] = palette[0];
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, w, h);
  const mr = media.getBoundingClientRect();
  const fit = getComputedStyle(media).objectFit || "fill";
  drawFitted(ctx, media, iw, ih, mr.left - rect.left, mr.top - rect.top, mr.width, mr.height, media instanceof HTMLCanvasElement ? "fill" : fit);

  const small = document.createElement("canvas");
  small.width = cols;
  small.height = rows;
  const sctx = small.getContext("2d", { willReadFrequently: true });
  if (!sctx) return shot;
  sctx.drawImage(sharp, 0, 0, cols, rows);
  try {
    shot.cells = sctx.getImageData(0, 0, cols, rows).data;
    shot.sharp = sharp;
  } catch {
    // Another origin without CORS: the canvas is tainted. Fall back to the element's own colours and its own pixels on screen.
  }
  return shot;
}

/* ── grains ────────────────────────────────────────────── */

export interface Grain {
  x: number;
  y: number;
  nx: number;
  ny: number;
  gx: number;
  gy: number;
  release: number;
  a: number;
  b: number;
  /** fillStyle strings: the grain's colour, then hotter steps for a burn. */
  colours: string[];
}

const HOT: [number, number, number] = [255, 168, 62];

export function makeGrains(shot: Snapshot, style: GrainStyle | "gather"): Grain[] {
  const { cols, rows, w, h, radius, cells, palette } = shot;
  const cw = w / cols;
  const ch = h / rows;
  const out: Grain[] = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const x = (gx + 0.5) * cw;
      const y = (gy + 0.5) * ch;
      if (radius > 0 && outsideCorner(x, y, w, h, radius)) continue;
      const nx = cols > 1 ? gx / (cols - 1) : 0.5;
      const ny = rows > 1 ? gy / (rows - 1) : 0.5;
      let r: number;
      let g: number;
      let b: number;
      if (cells) {
        const i = (gy * cols + gx) * 4;
        r = cells[i];
        g = cells[i + 1];
        b = cells[i + 2];
      } else {
        [r, g, b] = palette[Math.floor(hash2(gx * 3.7, gy * 5.1) * palette.length)];
      }
      const colours = [`rgb(${r},${g},${b})`];
      if (style === "burn") {
        for (let k = 1; k <= 4; k++) {
          const t = k / 4;
          colours.push(`rgb(${Math.round(r + (HOT[0] - r) * t)},${Math.round(g + (HOT[1] - g) * t)},${Math.round(b * (1 - t * 0.7) + 40 * t)})`);
        }
      }
      // Shards move as one: every grain in a shard shares its seeds.
      const sa = style === "shatter" ? hash2(Math.floor(nx * 7) * 1.7 + 3, Math.floor(ny * 9) * 2.3 + 11) : hash2(gx * 1.7 + 3, gy * 2.3 + 11);
      const sb = style === "shatter" ? hash2(Math.floor(nx * 7) * 3.1 + 19, Math.floor(ny * 9) * 1.3 + 5) : hash2(gx * 3.1 + 19, gy * 1.3 + 5);
      out.push({ x, y, nx, ny, gx, gy, release: releaseAt(style, nx, ny, noise2(nx * 6.5, ny * 8)), a: sa, b: sb, colours });
    }
  }
  return out;
}

function outsideCorner(x: number, y: number, w: number, h: number, r: number) {
  const cx = x < r ? r : x > w - r ? w - r : x;
  const cy = y < r ? r : y > h - r ? h - r : y;
  if (cx === x || cy === y) return false;
  return Math.hypot(x - cx, y - cy) > r;
}

/** Draws every grain that has let go at time t (0 to 1), offset by ox, oy. */
export function drawGrains(ctx: CanvasRenderingContext2D, grains: Grain[], style: GrainStyle | "gather", t: number, shot: Snapshot, ox: number, oy: number, span = 0.42) {
  // Shards are solid pieces (grains meet, the cracks open as shards part); everything else is loose grain with a hairline gap.
  const size = Math.max(1.2, (shot.w / shot.cols) * (style === "shatter" ? 1.06 : 0.92));
  const hw = shot.w / 2;
  const hh = shot.h / 2;
  for (let i = 0; i < grains.length; i++) {
    const g = grains[i];
    if (t < g.release) continue;
    const life = (t - g.release) / span;
    if (life >= 1) continue;
    const m = move(style, life, g.nx, g.ny, g.a, g.b);
    if (m.alpha <= 0.02) continue;
    const dx = style === "drain" ? m.dx * hw : m.dx;
    const dy = style === "drain" ? m.dy * hh : m.dy;
    const s = size * m.scale;
    ctx.globalAlpha = m.alpha;
    ctx.fillStyle = m.heat > 0.08 ? g.colours[Math.min(4, Math.max(1, Math.round(m.heat * 4)))] ?? g.colours[0] : g.colours[0];
    ctx.fillRect(ox + g.x + dx - s / 2, oy + g.y + dy - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

/** Draws what is still whole at time t: the sharp picture through a mask of the grains that haven't let go. */
export function drawRemaining(ctx: CanvasRenderingContext2D, shot: Snapshot, grains: Grain[], t: number, ox: number, oy: number, scratch: { mask: HTMLCanvasElement; img: ImageData; out: HTMLCanvasElement }) {
  if (!shot.sharp) return;
  const d = scratch.img.data;
  d.fill(0);
  let any = false;
  for (let i = 0; i < grains.length; i++) {
    const g = grains[i];
    if (t < g.release) {
      const k = (g.gy * shot.cols + g.gx) * 4;
      d[k] = d[k + 1] = d[k + 2] = d[k + 3] = 255;
      any = true;
    }
  }
  if (!any) return;
  const mctx = scratch.mask.getContext("2d");
  const octx = scratch.out.getContext("2d");
  if (!mctx || !octx) return;
  mctx.putImageData(scratch.img, 0, 0);
  octx.globalCompositeOperation = "copy";
  octx.drawImage(shot.sharp, 0, 0);
  octx.globalCompositeOperation = "destination-in";
  octx.imageSmoothingEnabled = false;
  octx.drawImage(scratch.mask, 0, 0, scratch.out.width, scratch.out.height);
  octx.globalCompositeOperation = "source-over";
  ctx.drawImage(scratch.out, ox, oy, shot.w, shot.h);
}

export function makeScratch(shot: Snapshot) {
  const mask = document.createElement("canvas");
  mask.width = shot.cols;
  mask.height = shot.rows;
  const out = document.createElement("canvas");
  out.width = shot.sharp?.width ?? 1;
  out.height = shot.sharp?.height ?? 1;
  const img = new ImageData(shot.cols, shot.rows);
  return { mask, img, out };
}

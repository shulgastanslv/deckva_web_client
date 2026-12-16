export type GrainStyle = "sand" | "burn" | "shatter" | "drain";

export interface AwayOptions {
  /** Milliseconds for the whole removal. Defaults by style, and shorter on rows. */
  duration?: number;
}

/* ── noise ─────────────────────────────────────────────── */

export const hash2 = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
};

export function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c + (d - c) * u - (a + (b - a) * u)) * v;
}

export const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const clamp = (n: number, lo: number, hi: number) => (n < lo ? lo : n > hi ? hi : n);

export function reducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/* ── where each grain lets go, and how it moves ────────── */

/** When (0 to 0.58 of the run) the grain at nx, ny lets go. */
export function releaseAt(style: GrainStyle | "gather", nx: number, ny: number, n: number) {
  const centre = Math.min(1, Math.hypot(nx - 0.5, ny - 0.5) * 1.42);
  let raw: number;
  if (style === "sand") raw = nx * 0.58 + ny * 0.1 + n * 0.24;
  else if (style === "burn") raw = (1 - nx) * 0.42 + (1 - ny) * 0.34 + n * 0.22;
  else if (style === "drain") raw = (1 - centre) * 0.54 + n * 0.24;
  else if (style === "shatter") raw = hash2(Math.floor(nx * 7), Math.floor(ny * 9)) * 0.42 + (1 - ny) * 0.28 + n * 0.14;
  else raw = centre * 0.38 + n * 0.32;
  return (clamp(raw, 0, 0.78) / 0.78) * 0.58;
}

export interface Motion {
  dx: number;
  dy: number;
  alpha: number;
  scale: number;
  heat: number;
}

const MOTION: Motion = { dx: 0, dy: 0, alpha: 1, scale: 1, heat: 0 };

/** Where a grain is at `life` (0 just let go, 1 gone), written into one shared object (no allocation per grain). */
export function move(style: GrainStyle | "gather", life: number, nx: number, ny: number, a: number, b: number): Motion {
  const t = clamp01(life);
  const out = MOTION;
  out.heat = 0;
  if (style === "sand") {
    const ease = 1 - Math.pow(1 - t, 2.4);
    // The front crosses left to right; grains blow back behind it, never over what is still whole.
    out.dx = (-18 - a * 46) * ease + Math.sin(t * 5 + b * 6.28) * 7 * t;
    out.dy = (-24 - b * 60) * Math.pow(t, 1.35);
    out.alpha = t < 0.14 ? 1 : Math.max(0, 1 - Math.pow((t - 0.14) / 0.86, 1.25));
    out.scale = 1 - t * 0.42;
  } else if (style === "burn") {
    const ease = 1 - Math.pow(1 - t, 2.4);
    out.dx = (a - 0.5) * 34 * ease + Math.sin(t * 7 + b * 10) * 7 * t;
    out.dy = (-34 - b * 84) * Math.pow(t, 1.45);
    out.heat = t < 0.5 ? Math.sin((t / 0.5) * Math.PI) : 0;
    out.alpha = Math.max(0, 1 - Math.pow(t, 1.35));
    out.scale = 1 + out.heat * 0.3 - t * 0.5;
  } else if (style === "shatter") {
    const ease = 1 - Math.pow(1 - t, 2.4);
    out.dx = (nx - 0.5) * 64 * ease + (a - 0.5) * 26 * t;
    out.dy = -12 * ease + (90 + b * 80) * t * t;
    out.alpha = Math.max(0, 1 - Math.pow(t, 1.6));
    out.scale = 1;
  } else if (style === "drain") {
    const pull = t * t * 0.97;
    const relX = (0.5 - nx) * 2;
    const relY = (0.5 - ny) * 2;
    const angle = t * t * (2.4 + a * 1.2);
    const cos = Math.cos(angle) - 1;
    const sin = Math.sin(angle);
    const restX = relX * (1 - pull);
    const restY = relY * (1 - pull);
    // relX/relY are in half-sizes; the caller scales dx/dy by the element's half width and height.
    out.dx = relX * pull + (restX * cos - restY * sin) * 0.35;
    out.dy = relY * pull + (restX * sin + restY * cos) * 0.35;
    out.alpha = Math.max(0, 1 - Math.pow(t, 1.7));
    out.scale = Math.max(0.25, 1 - t * 0.68);
  } else {
    // gather: from scattered (t = 0) to home (t = 1), inside the frame.
    const inv = 1 - t;
    const spread = Math.pow(inv, 2.15);
    const angle = a * Math.PI * 2 + inv * 1.9;
    const radius = (18 + b * 44) * spread;
    out.dx = Math.cos(angle) * radius;
    out.dy = Math.sin(angle) * radius;
    out.alpha = clamp01(0.24 + t * 0.82);
    out.scale = 0.68 + t * 0.32;
  }
  return out;
}

/* ── reading an element's pixels ───────────────────────── */

type Media = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement;

export function findMedia(el: Element): Media | null {
  if (el instanceof HTMLImageElement || el instanceof HTMLCanvasElement || el instanceof HTMLVideoElement) return el;
  return el.querySelector<Media>("img, canvas, video");
}

const naturalSize = (m: Media) =>
  m instanceof HTMLImageElement ? [m.naturalWidth, m.naturalHeight] : m instanceof HTMLVideoElement ? [m.videoWidth, m.videoHeight] : [m.width, m.height];

/** Draws a picture into a box the way object-fit (cover or contain) and object-position would. */
export function drawFitted(ctx: CanvasRenderingContext2D, m: Media | CanvasImageSource, iw: number, ih: number, x: number, y: number, w: number, h: number, fit = "cover") {
  if (!iw || !ih) return;
  const scale = fit === "contain" ? Math.min(w / iw, h / ih) : fit === "fill" ? 0 : Math.max(w / iw, h / ih);
  if (!scale) {
    ctx.drawImage(m as CanvasImageSource, x, y, w, h);
    return;
  }
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(m as CanvasImageSource, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function roundedPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function parseColour(value: string): [number, number, number, number] | null {
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.some((p) => Number.isNaN(p))) return null;
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}

/** Turns any CSS colour (oklch, a variable…) into rgb through the browser. */
function resolveColour(value: string): [number, number, number, number] | null {
  const direct = parseColour(value);
  if (direct) return direct;
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return null;
  probe.fillStyle = "#000";
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}

/** The colours an element shows without a picture: its own background (or the first one behind it), its text and its edge. */
export function elementPalette(el: Element): [number, number, number][] {
  let bg: [number, number, number, number] | null = null;
  for (let node: Element | null = el; node && !bg; node = node.parentElement) {
    const c = resolveColour(getComputedStyle(node).backgroundColor);
    if (c && c[3] > 0.5) bg = c;
  }
  const style = getComputedStyle(el);
  const fg = resolveColour(style.color);
  const edge = resolveColour(style.borderTopColor);
  const base: [number, number, number] = bg ? [bg[0], bg[1], bg[2]] : [128, 128, 128];
  const ink: [number, number, number] = fg ? [fg[0], fg[1], fg[2]] : [60, 60, 60];
  const line: [number, number, number] = edge ? [edge[0], edge[1], edge[2]] : ink;
  return [base, base, base, ink, line];
}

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

/* ── removals: one call on any element ─────────────────── */

const DURATION: Record<GrainStyle, number> = { sand: 1000, burn: 1250, shatter: 1050, drain: 1000 };
const PAD = 150;
const BACK_SPEED = 1.3;

interface Run {
  el: HTMLElement;
  style: GrainStyle;
  shot: Snapshot;
  grains: Grain[];
  scratch: ReturnType<typeof makeScratch>;
  canvas: HTMLCanvasElement;
  dpr: number;
  t: number;
  dir: 1 | -1;
  duration: number;
  last: number;
  frame: number;
  visibility: string;
  mask: string;
  waiting: { dir: 1 | -1; resolve: (done: boolean) => void }[];
}

const runs = new WeakMap<HTMLElement, Run>();

let layer: HTMLDivElement | null = null;
function topLayer() {
  if (layer && layer.isConnected) return layer;
  layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483000;contain:layout style;overflow:clip;";
  document.body.appendChild(layer);
  return layer;
}

/** The mask that hides an element up to the front at time t, for elements drawn by the page itself (rows, cards, pictures from another origin). */
function frontMask(style: GrainStyle, t: number) {
  const p = clamp01(t / 0.58);
  const soft = 9;
  if (style === "sand") {
    const x = p * (100 + soft) - soft;
    return `linear-gradient(90deg, transparent ${x}%, #000 ${x + soft}%)`;
  }
  if (style === "burn") {
    const x = p * (100 + soft) - soft;
    return `linear-gradient(315deg, transparent ${x}%, #000 ${x + soft}%)`;
  }
  if (style === "shatter") {
    const x = p * (100 + soft) - soft;
    return `linear-gradient(0deg, transparent ${x}%, #000 ${x + soft}%)`;
  }
  const r = (1 - p) * (100 + soft);
  return `radial-gradient(farthest-corner, #000 ${Math.max(0, r - soft)}%, transparent ${r}%)`;
}

function paint(run: Run) {
  const { el, canvas, shot, dpr } = run;
  // Follow the element through scrolling and layout; if the app has already removed it, stay where it was.
  if (el.isConnected) {
    const rect = el.getBoundingClientRect();
    canvas.style.transform = `translate(${rect.left - PAD}px, ${rect.top - PAD}px)`;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, shot.w + PAD * 2, shot.h + PAD * 2);
  if (shot.sharp) {
    drawRemaining(ctx, shot, run.grains, run.t, PAD, PAD, run.scratch);
  } else {
    const m = run.t <= 0 ? run.mask : frontMask(run.style, run.t);
    el.style.setProperty("mask-image", m);
    el.style.setProperty("-webkit-mask-image", m);
  }
  drawGrains(ctx, run.grains, run.style, run.t, shot, PAD, PAD);
}

function settle(run: Run, done: boolean, dir: 1 | -1) {
  const ready = run.waiting.filter((w) => w.dir === dir);
  run.waiting = run.waiting.filter((w) => w.dir !== dir);
  ready.forEach((w) => w.resolve(done));
}

function tick(run: Run, now: number) {
  const dt = Math.min(48, now - run.last);
  run.last = now;
  run.t += (run.dir * dt * (run.dir < 0 ? BACK_SPEED : 1)) / run.duration;
  if (run.dir > 0 && run.t >= 1) {
    run.t = 1;
    paint(run);
    run.canvas.remove();
    run.frame = 0;
    settle(run, true, 1);
    return;
  }
  if (run.dir < 0 && run.t <= 0) {
    run.t = 0;
    run.canvas.remove();
    run.el.style.visibility = run.visibility;
    run.el.style.setProperty("mask-image", run.mask);
    run.el.style.setProperty("-webkit-mask-image", run.mask);
    runs.delete(run.el);
    run.frame = 0;
    settle(run, true, -1);
    return;
  }
  paint(run);
  run.frame = requestAnimationFrame((n) => tick(run, n));
}

function start(run: Run) {
  if (!run.canvas.isConnected) topLayer().appendChild(run.canvas);
  if (run.frame) return;
  run.last = performance.now();
  run.frame = requestAnimationFrame((n) => tick(run, n));
}

function fade(el: HTMLElement, out: boolean) {
  const anim = el.animate([{ opacity: out ? 1 : 0 }, { opacity: out ? 0 : 1 }], { duration: 160, easing: "ease-out", fill: "forwards" });
  return anim.finished.then(() => {
    if (!out) anim.cancel();
    return true;
  });
}

const faded = new WeakSet<HTMLElement>();

/**
 * Plays a removal on any element and resolves true once it has gone (it stays hidden in the page until you remove it
 * from your state), or false if undoAway turned it back first.
 */
export function playAway(el: HTMLElement | null | undefined, style: GrainStyle, options: AwayOptions = {}): Promise<boolean> {
  if (!el) return Promise.resolve(false);
  if (reducedMotion()) {
    faded.add(el);
    return fade(el, true);
  }
  let run = runs.get(el);
  if (!run) {
    const shot = snapshot(el);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((shot.w + PAD * 2) * dpr);
    canvas.height = Math.round((shot.h + PAD * 2) * dpr);
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${shot.w + PAD * 2}px;height:${shot.h + PAD * 2}px;will-change:transform;`;
    const base = DURATION[style] * (shot.h < 90 ? 0.6 : 1);
    run = {
      el,
      style,
      shot,
      grains: makeGrains(shot, style),
      scratch: makeScratch(shot),
      canvas,
      dpr,
      t: 0,
      dir: 1,
      duration: options.duration ?? base,
      last: 0,
      frame: 0,
      visibility: el.style.visibility,
      mask: el.style.getPropertyValue("mask-image"),
      waiting: [],
    };
    runs.set(el, run);
    topLayer().appendChild(canvas);
    paint(run);
    // Drawn pictures take over from the element in the same frame, so nothing blinks.
    if (shot.sharp) el.style.visibility = "hidden";
  } else if (run.dir === 1 && run.t >= 1) {
    return Promise.resolve(true);
  }
  run.dir = 1;
  settle(run, false, -1);
  const r = run;
  const done = new Promise<boolean>((resolve) => r.waiting.push({ dir: 1, resolve }));
  start(run);
  return done;
}

/** Plays back whatever removal ran on the element, from wherever it is, and shows it again. Resolves true once it's back. */
export function undoAway(el: HTMLElement | null | undefined): Promise<boolean> {
  if (!el) return Promise.resolve(false);
  if (faded.has(el)) {
    faded.delete(el);
    return fade(el, false);
  }
  const run = runs.get(el);
  if (!run) return Promise.resolve(false);
  run.dir = -1;
  settle(run, false, 1);
  const done = new Promise<boolean>((resolve) => run.waiting.push({ dir: -1, resolve }));
  start(run);
  return done;
}

/** True while the element has been removed (or is being removed) and not brought back. */
export function isAway(el: HTMLElement | null | undefined) {
  if (!el) return false;
  if (faded.has(el)) return true;
  const run = runs.get(el);
  return !!run && run.dir === 1;
}

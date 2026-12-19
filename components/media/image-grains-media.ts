import { clamp01 } from "@/components/media/image-grains-math";


type Media = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement;

export function findMedia(el: Element): Media | null {
  if (el instanceof HTMLImageElement || el instanceof HTMLCanvasElement || el instanceof HTMLVideoElement) return el;
  return el.querySelector<Media>("img, canvas, video");
}

export const naturalSize = (m: Media) =>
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

export function roundedPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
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

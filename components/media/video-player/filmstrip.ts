export const THUMB_W = 160;
export const THUMB_H = 100;

export type FrameSource = HTMLCanvasElement | HTMLImageElement;
export const filmstripCache = new Map<string, FrameSource[]>();

export function drawCover(
  ctx: CanvasRenderingContext2D,
  src: FrameSource,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const sw = src instanceof HTMLCanvasElement ? src.width : src.naturalWidth;
  const sh = src instanceof HTMLCanvasElement ? src.height : src.naturalHeight;
  if (sw <= 0 || sh <= 0) return;
  const scale = Math.max(dw / sw, dh / sh);
  const cw = dw / scale;
  const ch = dh / scale;
  const sx = (sw - cw) * 0.5;
  const sy = (sh - ch) * 0.5;
  ctx.drawImage(src, sx, sy, cw, ch, dx, dy, dw, dh);
}

export const DEG = Math.PI / 180;

/** The smallest scale at which the image, turned by theta, still covers a W × H window. */
export function coverScale(w: number, h: number, W: number, H: number, theta: number) {
  const c = Math.abs(Math.cos(theta));
  const s = Math.abs(Math.sin(theta));
  return Math.max((W * c + H * s) / w, (W * s + H * c) / h);
}

/** How far the window's centre may sit from the image's centre, in the image's own turned frame. */
export function slack(w: number, h: number, W: number, H: number, theta: number, scale: number) {
  const c = Math.abs(Math.cos(theta));
  const s = Math.abs(Math.sin(theta));
  return { u: Math.max(0, (w * scale - (W * c + H * s)) / 2), v: Math.max(0, (h * scale - (W * s + H * c)) / 2) };
}

/** Keeps a pan inside what the window allows, worked out in the image's frame and turned back. */
export function clampPan(px: number, py: number, w: number, h: number, W: number, H: number, theta: number, scale: number) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  // The window's offset from the image centre is -pan; into the image frame by -theta.
  let u = -px * cos - py * sin;
  let v = px * sin - py * cos;
  const lim = slack(w, h, W, H, theta, scale);
  u = Math.max(-lim.u, Math.min(lim.u, u));
  v = Math.max(-lim.v, Math.min(lim.v, v));
  return { x: -(u * cos - v * sin), y: -(u * sin + v * cos) };
}

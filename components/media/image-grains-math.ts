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


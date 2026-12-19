export type Box = { x: number; y: number; w: number; h: number };

export type SnowLayout = {
  /** Size scale: the geometric mean of the element's sides, in CSS px. */
  s: number;
  /** Grid cell size in CSS px. */
  cell: number;
  /** Mask pixels per grid cell, along each side. */
  k: number;
  gw: number;
  gh: number;
  /** Canvas size in CSS px: exactly gw * cell by gh * cell. */
  cw: number;
  ch: number;
  /** Where the element sits in the canvas. */
  box: Box;
  /** Settled-cap height relative to the default. */
  cap: number;
};

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/* Tuning. Lengths are fractions of s, the element's size. */
const CELLS = 110; // grid cells across s
const CAP_BASE = 0.055; // cap height on the base level (a plate, a wordmark, a button)
const CAP_RAISED = 0.032; // cap height on shapes that stand on another
const GROOVE = 0.075; // gaps between raised shapes up to this wide catch snow
const SPEED = 0.42; // fall speed of the middle flakes, s per second
const GRAVITY = 2.3; // for clumps, s per second squared
const FLOW = 5; // cells of snow per second that a deposit settles in at
const MASS_GROOVE = 30; // cells of snow one grain packs into a gap
const MASS_CAP = 3.6; // cells of snow one grain adds to a cap
const FULL = 0.93; // share of the room that counts as dressed
const MAX_FLAKES = 900;
const MAX_CLUMPS = 1600;

const BACK = 0;
const MID = 1;
const FRONT = 2;

/** Where the canvas sits and how fine the grid is, for an element of this size. */
export function snowLayout(w: number, h: number, dpr: number, spread = 1): SnowLayout {
  const s = Math.sqrt(Math.max(1, w) * Math.max(1, h));
  const cell = clamp(s / CELLS, 0.5, 8);
  const pad = clamp(spread, 1, 2.4);
  const side = clamp(s * 0.35 * pad, 24 * pad, 220);
  const top = clamp(s * 0.55 * pad, 36 * pad, 320);
  const bottom = clamp(s * 0.3 * pad, 20 * pad, 180);
  const gw = Math.ceil((w + side * 2) / cell);
  const gh = Math.ceil((h + top + bottom) / cell);
  let k = clamp(Math.ceil((cell * dpr) / 1.7), 1, 5);
  while (k > 1 && gw * gh * k * k > 1_400_000) k--;
  return { s, cell, k, gw, gh, cw: gw * cell, ch: gh * cell, box: { x: side, y: top, w, h }, cap: pad };
}

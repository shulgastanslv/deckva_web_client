export const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

/* Tuning. Lengths are fractions of s, the element's size. */
export const CELLS = 110; // grid cells across s
export const CAP_BASE = 0.055; // cap height on the base level (a plate, a wordmark, a button)
export const CAP_RAISED = 0.032; // cap height on shapes that stand on another
export const GROOVE = 0.075; // gaps between raised shapes up to this wide catch snow
export const SPEED = 0.42; // fall speed of the middle flakes, s per second
export const GRAVITY = 2.3; // for clumps, s per second squared
export const FLOW = 5; // cells of snow per second that a deposit settles in at
export const MASS_GROOVE = 30; // cells of snow one grain packs into a gap
export const MASS_CAP = 3.6; // cells of snow one grain adds to a cap
export const FULL = 0.93; // share of the room that counts as dressed
export const MAX_FLAKES = 900;
export const MAX_CLUMPS = 1600;

export const BACK = 0;
export const MID = 1;
export const FRONT = 2;

export type Run = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  shed0: number;
  shed1: number;
};

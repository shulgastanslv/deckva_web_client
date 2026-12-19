export type { Box, SnowLayout } from "@/components/effects/snowfall-layout";
export { snowLayout } from "@/components/effects/snowfall-layout";
export type { ShapeMap } from "@/components/effects/snowfall-shape";
export { readShape } from "@/components/effects/snowfall-shape";
import type { SnowLayout } from "@/components/effects/snowfall-layout";
import type { ShapeMap } from "@/components/effects/snowfall-shape";

import {
  fillStatic as fillStaticSim,
  initSnowSim,
} from "@/components/effects/snowfall-sim-build";
import { shake as shakeSim } from "@/components/effects/snowfall-sim-clumps";
import { prewarm as prewarmSim } from "@/components/effects/snowfall-sim-flakes";
import {
  moving as movingSim,
  step as stepSim,
  takeSettled as takeSettledSim,
} from "@/components/effects/snowfall-sim-frame";
import {
  MAX_CLUMPS,
  MAX_FLAKES,
  type Run,
} from "@/components/effects/snowfall-sim-tune";

/* ── The simulation ───────────────────────────────────── */

export class SnowSim {
  layout: SnowLayout;
  bands: number;
  /** Mask for the renderer, RGBA at gw * k by gh * k: where snow may show, how shaded it is there, and where the shape is. */
  mask: Uint8Array;
  /** Settled snow for the renderer, one byte per cell; the shape's mask clips it. */
  view: Uint8Array;
  /** Snow in the air after a shake, one byte per cell; nothing clips it, since it falls in front. */
  clumpView: Uint8Array;
  /** Flakes for the renderer: x, y, radius, alpha, softness, behind-the-logo, per flake. */
  instances: Float32Array;
  instanceCount = 0;
  viewDirty = true;

  snowing = true;
  intensity = 1;
  keepFalling = false;

  cells: number;
  lev: Int8Array;
  groove: Uint8Array;
  runOf: Int32Array[];
  hmax: Float32Array[];
  runs: Run[] = [];
  d: Float32Array;
  pend: Float32Array;
  owner: Int8Array;
  inPend: Uint8Array;
  pendList: number[] = [];
  edgeCells: Int32Array;
  edgeNbrs: Int32Array;
  capacity: number;

  // flakes
  n = 0;
  fx = new Float32Array(MAX_FLAKES);
  fy = new Float32Array(MAX_FLAKES);
  fvx = new Float32Array(MAX_FLAKES);
  fvy = new Float32Array(MAX_FLAKES);
  fterm = new Float32Array(MAX_FLAKES);
  fr = new Float32Array(MAX_FLAKES);
  fa = new Float32Array(MAX_FLAKES);
  fsoft = new Float32Array(MAX_FLAKES);
  fph = new Float32Array(MAX_FLAKES);
  ffreq = new Float32Array(MAX_FLAKES);
  famp = new Float32Array(MAX_FLAKES);
  fmass = new Float32Array(MAX_FLAKES);
  fkind = new Int8Array(MAX_FLAKES);
  fband = new Int8Array(MAX_FLAKES);

  // clumps
  cn = 0;
  cx = new Float32Array(MAX_CLUMPS);
  cy = new Float32Array(MAX_CLUMPS);
  cvx = new Float32Array(MAX_CLUMPS);
  cvy = new Float32Array(MAX_CLUMPS);
  cr = new Float32Array(MAX_CLUMPS);
  cage = new Float32Array(MAX_CLUMPS);
  cax = new Float32Array(MAX_CLUMPS);
  cay = new Float32Array(MAX_CLUMPS);

  time = 0;
  acc = 0;
  ramp = 0;
  pause = 0;
  full = false;
  snowTime = 0;
  checkTimer = 0;
  armed = false;
  clumpsShown = false;
  stampId = 0;
  stamp: Int32Array;
  queue: Int32Array;
  u: number;
  v0: number;
  rate: number;

  constructor(shape: ShapeMap, layout: SnowLayout) {
    initSnowSim(this, shape, layout);
  }

  /** Dress the shape fully at once (reduced motion), or just count how many cells that takes. */
  fillStatic(apply: boolean) {
    return fillStaticSim(this, apply);
  }

  /** Fill the sky above the element so the first flakes land almost at once. */
  prewarm() {
    prewarmSim(this);
  }

  /** Knock the snow off: it breaks into clumps that pop up with the element and fall away. */
  shake(power = 1) {
    shakeSim(this, power);
  }

  /** Advance by dt seconds. Returns whether anything is still moving or about to. */
  step(dt: number) {
    return stepSim(this, dt);
  }

  moving() {
    return movingSim(this);
  }

  /** True once after a snowfall has finished and everything is still. */
  takeSettled() {
    return takeSettledSim(this);
  }
}

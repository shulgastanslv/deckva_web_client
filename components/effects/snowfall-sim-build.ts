import type { SnowLayout } from "@/components/effects/snowfall-layout";
import type { ShapeMap } from "@/components/effects/snowfall-shape";
import { boxBlur, morph } from "@/components/effects/snowfall-raster";
import type { SnowSim } from "@/components/effects/snowfall-sim";
import {
  CAP_BASE,
  CAP_RAISED,
  CELLS,
  GROOVE,
  MAX_FLAKES,
  SPEED,
  clamp,
  type Run,
} from "@/components/effects/snowfall-sim-tune";

import { buildView } from "@/components/effects/snowfall-sim-frame";

export function initSnowSim(sim: SnowSim, shape: ShapeMap, layout: SnowLayout) {
  sim.layout = layout;
  const { gw, gh, k, s, cell } = layout;
  const cells = gw * gh;
  sim.cells = cells;
  sim.bands = shape.maxLevel + 1;
  sim.d = new Float32Array(cells);
  sim.pend = new Float32Array(cells);
  sim.owner = new Int8Array(cells).fill(-1);
  sim.inPend = new Uint8Array(cells);
  sim.view = new Uint8Array(cells);
  sim.clumpView = new Uint8Array(cells);
  sim.stamp = new Int32Array(cells);
  sim.queue = new Int32Array(Math.min(cells, 20000));
  sim.instances = new Float32Array(MAX_FLAKES * 6);

  // Levels per cell, read at the middle of each cell.
  const mw = gw * k;
  const lev = new Int8Array(cells);
  const half = k >> 1;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) lev[y * gw + x] = shape.level[(y * k + half) * mw + x * k + half];
  sim.lev = lev;

  // Gaps between shapes of one level, over the level behind them, catch snow: the cells a closing of those shapes fills
  // in (grown by half the widest gap, then shrunk back), so the joins where gaps meet count too.
  const reach = Math.max(1, Math.round((GROOVE * CELLS) / 2));
  const groove = new Uint8Array(cells);
  for (let b = 1; b < sim.bands; b++) {
    const wall = new Uint8Array(cells);
    for (let c = 0; c < cells; c++) wall[c] = lev[c] >= b ? 1 : 0;
    const closed = morph(morph(wall, gw, gh, reach, 1), gw, gh, reach, 0);
    for (let c = 0; c < cells; c++) if (!wall[c] && closed[c] && lev[c] === b - 1) groove[c] = b + 1;
  }
  sim.groove = groove;

  // Top edges of each level, joined into runs that can carry a cap; caps round off towards a run's ends.
  sim.runOf = [];
  sim.hmax = [];
  for (let b = 0; b < sim.bands; b++) {
    const runOf = new Int32Array(cells).fill(-1);
    const hmax = new Float32Array(cells);
    const cap = ((b === 0 ? CAP_BASE : CAP_RAISED) * s * sim.layout.cap) / cell;
    const isLedge = (c: number) => lev[c] >= b && (c < gw || lev[c - gw] < b);
    const stack: number[] = [];
    for (let c0 = 0; c0 < cells; c0++) {
      if (runOf[c0] >= 0 || !isLedge(c0)) continue;
      const id = sim.runs.length;
      const members: number[] = [];
      const run: Run = { x0: Infinity, y0: 0, x1: -Infinity, y1: 0, shed0: 0, shed1: 0 };
      runOf[c0] = id;
      stack.push(c0);
      while (stack.length) {
        const c = stack.pop() as number;
        members.push(c);
        const x = c % gw;
        const y = (c - x) / gw;
        if (x < run.x0 || (x === run.x0 && y > run.y0)) {
          run.x0 = x;
          run.y0 = y;
        }
        if (x > run.x1 || (x === run.x1 && y > run.y1)) {
          run.x1 = x;
          run.y1 = y;
        }
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
            const nc = ny * gw + nx;
            if (runOf[nc] < 0 && isLedge(nc)) {
              runOf[nc] = id;
              stack.push(nc);
            }
          }
        }
      }
      for (const c of members) {
        const x = c % gw;
        const dx = Math.min(x - run.x0, run.x1 - x);
        hmax[c] = cap * Math.sqrt(Math.min(1, (dx + 0.6) / (cap * 1.15)));
      }
      sim.runs.push(run);
    }
    sim.runOf.push(runOf);
    sim.hmax.push(hmax);
  }

  // The frontmost shapes hide the snow; their cells next to snow borrow its value so it meets them cleanly.
  const front = sim.bands - 1;
  const edges: number[] = [];
  const nbrs: number[] = [];
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const c = y * gw + x;
      if (lev[c] !== front) continue;
      const list = [x > 0 ? c - 1 : -1, x < gw - 1 ? c + 1 : -1, y > 0 ? c - gw : -1, y < gh - 1 ? c + gw : -1].map((nc) => (nc >= 0 && lev[nc] < front ? nc : -1));
      if (list.every((nc) => nc < 0)) continue;
      edges.push(c);
      nbrs.push(...list);
    }
  }
  sim.edgeCells = Int32Array.from(edges);
  sim.edgeNbrs = Int32Array.from(nbrs);

  sim.mask = buildMask(sim, shape);
  sim.capacity = Math.max(1, fillStatic(sim, false));

  sim.u = clamp(s / CELLS, 1.05, 5);
  sim.v0 = clamp(SPEED * s, 46, 190);
  // One flake in the air for about every 420 square pixels of sky, so a small logo gets a light fall, not a blizzard.
  const count = clamp((layout.cw * layout.ch) / 420, 10, 320);
  sim.rate = count / (layout.ch / sim.v0);
}

export function buildMask(sim: SnowSim, shape: ShapeMap) {
  const { gw, gh, k } = sim.layout;
  const w = gw * k;
  const h = gh * k;
  const L = shape.level;
  const front = sim.bands - 1;
  const out = new Uint8Array(w * h * 4);
  const shade = new Float32Array(w * h);
  const radius = Math.max(1, Math.round(k * 1.3));
  for (let m = -1; m < front; m++) {
    let any = false;
    const src = new Float32Array(w * h);
    for (let i = 0; i < src.length; i++) {
      if (L[i] > m) src[i] = 1;
      if (L[i] === m) any = true;
    }
    if (!any) continue;
    const blurred = boxBlur(boxBlur(src, w, h, radius), w, h, radius);
    for (let i = 0; i < src.length; i++) if (L[i] === m) shade[i] = blurred[i];
  }
  for (let i = 0, p = 0; i < L.length; i++, p += 4) {
    const l = L[i];
    out[p] = l < front ? 255 : 0;
    out[p + 1] = l < front ? Math.round(clamp(shade[i] * 1.6, 0, 1) * 255) : 0;
    out[p + 2] = l >= 0 ? 255 : 0;
    out[p + 3] = 255;
  }
  return out;
}

/** Dress the shape fully at once (reduced motion), or just count how many cells that takes. */
export function fillStatic(sim: SnowSim, apply: boolean) {
  const { gw } = sim.layout;
  const t = new Float32Array(sim.cells);
  const own = new Int8Array(sim.cells).fill(-1);
  for (let c = 0; c < sim.cells; c++) {
    const g = sim.groove[c];
    if (g) {
      t[c] = 1;
      own[c] = g - 1;
    }
  }
  for (let b = 0; b < sim.bands; b++) {
    const runOf = sim.runOf[b];
    const hmax = sim.hmax[b];
    for (let c = 0; c < sim.cells; c++) {
      if (runOf[c] < 0) continue;
      const h = hmax[c];
      for (let r = 1; r <= Math.ceil(h); r++) {
        const cc = c - r * gw;
        if (cc < 0 || sim.lev[cc] >= b) break;
        t[cc] = Math.max(t[cc], clamp(h - r + 1, 0, 1));
        if (own[cc] < 0) own[cc] = b;
      }
    }
  }
  let count = 0;
  for (let c = 0; c < sim.cells; c++) if (t[c] >= 0.5) count++;
  if (apply) {
    sim.d.set(t);
    sim.owner.set(own);
    sim.n = 0;
    sim.cn = 0;
    sim.full = true;
    sim.viewDirty = true;
    buildView(sim);
  }
  return count;
}

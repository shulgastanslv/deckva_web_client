import type { SnowSim } from "@/components/effects/snowfall-sim";
import {
  CAP_BASE,
  CELLS,
  GROOVE,
  MASS_CAP,
  MASS_GROOVE,
} from "@/components/effects/snowfall-sim-tune";

export function filled(sim: SnowSim, c: number, band: number) {
  return sim.owner[c] === band && sim.d[c] + sim.pend[c] >= 0.5;
}
export function blocked(sim: SnowSim, c: number, band: number) {
  return sim.lev[c] >= band || filled(sim, c, band);
}
export function supported(sim: SnowSim, c: number, band: number, inGroove: boolean) {
  const below = c + sim.layout.gw;
  if (below >= sim.cells) return true;
  if (sim.lev[below] >= band || filled(sim, below, band)) return true;
  return inGroove && sim.groove[below] !== band + 1;
}
export function addPend(sim: SnowSim, c: number, amount: number, band: number) {
  sim.pend[c] += amount;
  sim.owner[c] = band;
  if (!sim.inPend[c]) {
    sim.inPend[c] = 1;
    sim.pendList.push(c);
  }
}

/** Height of the snow column standing on a ledge if this cell were filled, or -1 when the cell is not over one. */
export function capHeight(sim: SnowSim, c: number, band: number) {
  const { gw } = sim.layout;
  const limit = Math.ceil(((CAP_BASE * sim.layout.s * sim.layout.cap) / sim.layout.cell) * 1.2) + 3;
  let rows = 1;
  let cc = c + gw;
  while (cc < sim.cells && rows <= limit) {
    if (sim.lev[cc] >= band) return sim.runOf[band][cc] >= 0 && rows <= sim.hmax[band][cc] + 0.5 ? rows : -1;
    if (!filled(sim, cc, band)) return -1;
    rows++;
    cc += gw;
  }
  return -1;
}

/** Spread a grain's snow along one row from where it landed; returns what did not fit. */
export function spreadRow(sim: SnowSim, x0: number, row: number, mass: number, band: number, inGroove: boolean, reach: number) {
  const { gw } = sim.layout;
  const base = row * gw;
  const ok = (x: number) => {
    if (x < 0 || x >= gw) return false;
    const c = base + x;
    if (sim.lev[c] >= band) return false;
    if (inGroove ? sim.groove[c] !== band + 1 : capHeight(sim, c, band) < 0) return false;
    if (sim.owner[c] >= 0 && sim.owner[c] !== band && sim.d[c] + sim.pend[c] > 0.05) return false;
    return supported(sim, c, band, inGroove);
  };
  if (!ok(x0)) return mass;
  let left = x0;
  let right = x0;
  const take = (x: number) => {
    const c = base + x;
    const room = 1 - sim.d[c] - sim.pend[c];
    if (room <= 0.001) return;
    const t = Math.min(room, mass);
    addPend(sim, c, t, band);
    mass -= t;
  };
  take(x0);
  for (let i = 1; i <= reach && mass > 0.001; i++) {
    const goLeft = left === x0 - i + 1 && ok(x0 - i);
    const goRight = right === x0 + i - 1 && ok(x0 + i);
    if (!goLeft && !goRight) break;
    if (goLeft) {
      left = x0 - i;
      take(left);
    }
    if (goRight && mass > 0.001) {
      right = x0 + i;
      take(right);
    }
  }
  return mass;
}
export function deposit(sim: SnowSim, gx: number, gy: number, band: number, mass: number) {
  const { gw } = sim.layout;
  sim.armed = true;
  if (sim.groove[gy * gw + gx] === band + 1) {
    pour(sim, gx, gy, band, mass * MASS_GROOVE);
    return;
  }
  let left = mass * MASS_CAP;
  for (let row = gy; row >= 0 && row > gy - 4 && left > 0.001; row--) left = spreadRow(sim, gx, row, left, band, false, 1);
}

/** Snow in a gap settles like a liquid: into the lowest open cells it can reach, so the level rises evenly. */
export function pour(sim: SnowSim, gx: number, gy: number, band: number, mass: number) {
  const { gw, gh } = sim.layout;
  const tag = band + 1;
  const span = Math.round(GROOVE * CELLS) * 4;
  const stamp = ++sim.stampId;
  const queue = sim.queue;
  const room = (c: number) => 1 - sim.d[c] - sim.pend[c];
  let head = 0;
  let tail = 0;
  const start = gy * gw + gx;
  queue[tail++] = start;
  sim.stamp[start] = stamp;
  while (head < tail && tail < queue.length - 4) {
    const c = queue[head++];
    const x = c % gw;
    const y = (c - x) / gw;
    const next = [x > 0 ? c - 1 : -1, x < gw - 1 ? c + 1 : -1, y < gh - 1 ? c + gw : -1, y > gy ? c - gw : -1];
    for (const n of next) {
      if (n < 0 || sim.stamp[n] === stamp) continue;
      const nx = n % gw;
      if (Math.abs(nx - gx) > span || sim.groove[n] !== tag || sim.lev[n] >= band || room(n) <= 0.02) continue;
      sim.stamp[n] = stamp;
      queue[tail++] = n;
    }
  }
  // Lowest first, counting cells further from where the grain fell as a little higher, so the snow mounds slightly
  // where it lands instead of lying dead flat. The mound stays under one row, so a row always fills before the one
  // above it and no pocket is left under an overhang (the bar of an H).
  const found = Array.from(queue.subarray(0, tail));
  const level = (c: number) => ((c / gw) | 0) - Math.min(0.85, Math.abs((c % gw) - gx) * 0.3);
  found.sort((a, b) => level(b) - level(a));
  for (const c of found) {
    const r = room(c);
    if (r <= 0.001) continue;
    const t = Math.min(r, mass);
    addPend(sim, c, t, band);
    mass -= t;
    if (mass <= 0.001) break;
  }
}

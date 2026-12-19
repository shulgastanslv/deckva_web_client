import type { SnowSim } from "@/components/effects/snowfall-sim";
import { BACK, FLOW, FULL } from "@/components/effects/snowfall-sim-tune";
import { spawn, stepFlakes } from "@/components/effects/snowfall-sim-flakes";
import { stepClumps } from "@/components/effects/snowfall-sim-clumps";

export function flow(sim: SnowSim, dt: number) {
  if (!sim.pendList.length) return;
  const step = FLOW * dt;
  let w = 0;
  for (let i = 0; i < sim.pendList.length; i++) {
    const c = sim.pendList[i];
    const t = Math.min(sim.pend[c], step);
    sim.pend[c] -= t;
    sim.d[c] = Math.min(1, sim.d[c] + t);
    if (sim.pend[c] > 1e-4) sim.pendList[w++] = c;
    else {
      sim.pend[c] = 0;
      sim.inPend[c] = 0;
    }
  }
  sim.pendList.length = w;
  sim.viewDirty = true;
}
export function checkFull(sim: SnowSim, dt: number) {
  if (sim.full || !sim.snowing) return;
  sim.snowTime += dt;
  sim.checkTimer += dt;
  if (sim.checkTimer < 0.4) return;
  sim.checkTimer = 0;
  let count = 0;
  for (let c = 0; c < sim.cells; c++) if (sim.d[c] >= 0.5) count++;
  if (count >= sim.capacity * FULL || sim.snowTime > 40) sim.full = true;
}
export function buildView(sim: SnowSim) {
  const v = sim.view;
  const d = sim.d;
  for (let c = 0; c < sim.cells; c++) v[c] = d[c] >= 1 ? 255 : (d[c] * 255) | 0;
  const edges = sim.edgeCells;
  const nb = sim.edgeNbrs;
  for (let e = 0; e < edges.length; e++) {
    let m = 0;
    for (let j = e * 4; j < e * 4 + 4; j++) {
      const nc = nb[j];
      if (nc >= 0 && v[nc] > m) m = v[nc];
    }
    v[edges[e]] = m;
  }
  const cv = sim.clumpView;
  cv.fill(0);
  if (sim.cn) {
    const { gw, gh, cell } = sim.layout;
    for (let j = 0; j < sim.cn; j++) {
      if (sim.cage[j] < 0) continue;
      const rc = (sim.cr[j] * Math.max(0.55, 1 - 0.35 * sim.cage[j])) / cell + 0.5;
      const px = sim.cx[j] / cell - 0.5;
      const py = sim.cy[j] / cell - 0.5;
      const x0 = Math.max(0, Math.floor(px - rc));
      const x1 = Math.min(gw - 1, Math.ceil(px + rc));
      const y0 = Math.max(0, Math.floor(py - rc));
      const y1 = Math.min(gh - 1, Math.ceil(py + rc));
      const r2 = rc * rc;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dd = ((x - px) * (x - px) + (y - py) * (y - py)) / r2;
          if (dd >= 1) continue;
          const val = Math.min(255, (1.3 * (1 - dd) * 255) | 0);
          const c = y * gw + x;
          if (val > cv[c]) cv[c] = val;
        }
      }
    }
  }
}
export function writeInstances(sim: SnowSim) {
  const out = sim.instances;
  let p = 0;
  for (let i = 0; i < sim.n; i++) {
    out[p++] = sim.fx[i];
    out[p++] = sim.fy[i];
    out[p++] = sim.fr[i];
    out[p++] = sim.fa[i];
    out[p++] = sim.fsoft[i];
    out[p++] = sim.fkind[i] === BACK ? 1 : 0;
  }
  sim.instanceCount = sim.n;
}

/** Advance by dt seconds. Returns whether anything is still moving or about to. */
export function step(sim: SnowSim, dt: number) {
  sim.time += dt;
  const target = sim.pause > 0 || !sim.snowing ? 0 : sim.full ? (sim.keepFalling ? 0.35 : 0) : 1;
  sim.pause = Math.max(0, sim.pause - dt);
  sim.ramp += (target - sim.ramp) * Math.min(1, (target > sim.ramp ? 1.6 : 0.7) * dt);
  if (target === 0 && sim.ramp < 0.02) sim.ramp = 0;
  sim.acc += sim.rate * sim.intensity * sim.ramp * dt;
  while (sim.acc >= 1) {
    sim.acc -= 1;
    spawn(sim, -sim.u * 6);
  }
  stepFlakes(sim, dt);
  stepClumps(sim, dt);
  flow(sim, dt);
  checkFull(sim, dt);
  if (sim.viewDirty) {
    buildView(sim);
  }
  writeInstances(sim);
  return moving(sim);
}

export function moving(sim: SnowSim) {
  return sim.n > 0 || sim.cn > 0 || sim.pendList.length > 0 || sim.ramp > 0 || sim.pause > 0 || (sim.snowing && (!sim.full || sim.keepFalling));
}

/** True once after a snowfall has finished and everything is still. */
export function takeSettled(sim: SnowSim) {
  if (!sim.armed || moving(sim)) return false;
  sim.armed = false;
  return true;
}

import type { SnowSim } from "@/components/effects/snowfall-sim";
import {
  FRONT,
  GRAVITY,
  MAX_CLUMPS,
} from "@/components/effects/snowfall-sim-tune";

import { addFlake } from "@/components/effects/snowfall-sim-flakes";

/** Knock the snow off: it breaks into clumps that pop up with the element and fall away. */
export function shake(sim: SnowSim, power = 1) {
  const { gw, gh, cell, s, box } = sim.layout;
  const mid = box.x + box.w / 2;
  // Clumps of about three cells across, so the snow breaks into pieces rather than dust.
  for (let y = 0; y < gh - 2; y += 3) {
    for (let x = 0; x < gw - 2; x += 3) {
      let m = 0;
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) m += sim.d[(y + dy) * gw + x + dx] + sim.pend[(y + dy) * gw + x + dx];
      if (m < 1.1 || sim.cn >= MAX_CLUMPS) continue;
      const j = sim.cn++;
      const px = (x + 1.5) * cell;
      sim.cx[j] = px;
      sim.cy[j] = (y + 1.5) * cell;
      sim.cr[j] = cell * Math.sqrt(m) * 0.82;
      sim.cage[j] = 0;
      // The snow lifts as one piece with the element, then each clump drifts its own way as it falls.
      sim.cvx[j] = ((Math.random() - 0.5) * 0.08 + ((px - mid) / s) * 0.22) * s * power;
      sim.cvy[j] = -s * (0.44 + Math.random() * 0.05) * power;
      sim.cax[j] = (Math.random() - 0.5) * 0.9 * s;
      sim.cay[j] = (Math.random() - 0.3) * 0.9 * s;
    }
  }
  sim.d.fill(0);
  sim.pend.fill(0);
  sim.owner.fill(-1);
  sim.inPend.fill(0);
  sim.pendList = [];
  for (const run of sim.runs) run.shed0 = run.shed1 = 0;
  sim.full = false;
  sim.snowTime = 0;
  sim.pause = 0.7;
  sim.armed = true;
  sim.viewDirty = true;
}
export function stepClumps(sim: SnowSim, dt: number) {
  if (!sim.cn) {
    if (sim.clumpsShown) {
      sim.clumpsShown = false;
      sim.viewDirty = true;
    }
    return;
  }
  sim.clumpsShown = true;
  const g = GRAVITY * sim.layout.s;
  const { ch } = sim.layout;
  for (let j = sim.cn - 1; j >= 0; j--) {
    const age = (sim.cage[j] += dt);
    if (age < 0) continue;
    sim.cvy[j] += g * dt;
    if (age > 0.18) {
      sim.cvx[j] += sim.cax[j] * dt;
      sim.cvy[j] += sim.cay[j] * dt;
    }
    sim.cx[j] += sim.cvx[j] * dt;
    sim.cy[j] += sim.cvy[j] * dt;
    // Powder breaks off as it falls.
    if (age > 0.08 && sim.cr[j] > sim.layout.cell * 1.6 && Math.random() < dt * 0.9) {
      const i = addFlake(sim, FRONT, sim.cx[j], sim.cy[j], -1);
      if (i >= 0) {
        sim.fr[i] = sim.u * (0.7 + Math.random() * 0.8);
        sim.fa[i] = 0.75;
        sim.fsoft[i] = 0.5;
        sim.fvy[i] = sim.cvy[j] * 0.5;
        sim.fvx[i] = sim.cvx[j] * 0.6 + (Math.random() - 0.5) * sim.v0 * 0.6;
        sim.fterm[i] = sim.v0 * (0.7 + Math.random() * 0.4);
      }
    }
    const r = sim.cr[j] * Math.max(0.55, 1 - 0.35 * age);
    if (sim.cy[j] - r > ch) {
      const last = --sim.cn;
      sim.cx[j] = sim.cx[last];
      sim.cy[j] = sim.cy[last];
      sim.cvx[j] = sim.cvx[last];
      sim.cvy[j] = sim.cvy[last];
      sim.cr[j] = sim.cr[last];
      sim.cage[j] = sim.cage[last];
      sim.cax[j] = sim.cax[last];
      sim.cay[j] = sim.cay[last];
    }
  }
  sim.viewDirty = true;
}

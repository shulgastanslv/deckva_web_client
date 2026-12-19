import type { SnowSim } from "@/components/effects/snowfall-sim";
import {
  BACK,
  CAP_BASE,
  FRONT,
  MAX_FLAKES,
  MID,
} from "@/components/effects/snowfall-sim-tune";

import {
  blocked,
  deposit,
  filled,
  supported,
} from "@/components/effects/snowfall-sim-cells";

export function addFlake(sim: SnowSim, kind: number, x: number, y: number, band: number) {
  if (sim.n >= MAX_FLAKES) return -1;
  const i = sim.n++;
  const { u, v0 } = sim;
  const s = sim.layout.s;
  sim.fkind[i] = kind;
  sim.fband[i] = band;
  sim.fx[i] = x;
  sim.fy[i] = y;
  sim.fvx[i] = 0;
  sim.fph[i] = Math.random() * Math.PI * 2;
  sim.ffreq[i] = Math.PI * 2 * (0.22 + Math.random() * 0.32);
  sim.fmass[i] = 1;
  if (kind === BACK) {
    sim.fr[i] = Math.max(0.7, u * (0.5 + Math.random() * 0.32));
    sim.fterm[i] = v0 * (0.52 + Math.random() * 0.14);
    sim.fa[i] = 0.42 + Math.random() * 0.2;
    sim.fsoft[i] = 0.25;
    sim.famp[i] = s * 0.02 * (0.5 + Math.random());
  } else if (kind === FRONT) {
    sim.fr[i] = u * (2.5 + Math.random() * 1.9);
    sim.fterm[i] = v0 * (1.45 + Math.random() * 0.35);
    sim.fa[i] = 0.32 + Math.random() * 0.2;
    sim.fsoft[i] = 1;
    sim.famp[i] = s * 0.05 * (0.5 + Math.random());
  } else {
    sim.fr[i] = Math.max(0.9, u * (0.85 + Math.random() * 0.65));
    sim.fterm[i] = v0 * (0.86 + Math.random() * 0.3);
    sim.fa[i] = 0.92;
    sim.fsoft[i] = 0.12;
    sim.famp[i] = s * 0.035 * (0.4 + Math.random());
  }
  sim.fvy[i] = sim.fterm[i];
  return i;
}
export function spawn(sim: SnowSim, y: number) {
  const roll = Math.random();
  const x = Math.random() * sim.layout.cw;
  if (roll < 0.22) return addFlake(sim, BACK, x, y, -1);
  if (roll < 0.3) return addFlake(sim, FRONT, x, y, -1);
  // Raised shapes catch more: weight each band by how far forward it stands.
  let total = 0;
  for (let b = 0; b < sim.bands; b++) total += b === 0 ? 1.2 : 2.4;
  let pick = Math.random() * total;
  let band = 0;
  for (let b = 0; b < sim.bands; b++) {
    pick -= b === 0 ? 1.2 : 2.4;
    if (pick <= 0) {
      band = b;
      break;
    }
  }
  return addFlake(sim, MID, x, y, band);
}

/** Fill the sky above the element so the first flakes land almost at once. */
export function prewarm(sim: SnowSim) {
  const top = sim.layout.box.y * 0.95;
  const count = Math.round(sim.rate * (top / sim.v0) * sim.intensity);
  for (let i = 0; i < count; i++) spawn(sim, Math.random() * top);
  sim.ramp = 1;
}
export function removeFlake(sim: SnowSim, i: number) {
  const last = --sim.n;
  if (i === last) return;
  sim.fx[i] = sim.fx[last];
  sim.fy[i] = sim.fy[last];
  sim.fvx[i] = sim.fvx[last];
  sim.fvy[i] = sim.fvy[last];
  sim.fterm[i] = sim.fterm[last];
  sim.fr[i] = sim.fr[last];
  sim.fa[i] = sim.fa[last];
  sim.fsoft[i] = sim.fsoft[last];
  sim.fph[i] = sim.fph[last];
  sim.ffreq[i] = sim.ffreq[last];
  sim.famp[i] = sim.famp[last];
  sim.fmass[i] = sim.fmass[last];
  sim.fkind[i] = sim.fkind[last];
  sim.fband[i] = sim.fband[last];
}

export function shed(sim: SnowSim, runId: number, gx: number, band: number, mass: number) {
  const run = sim.runs[runId];
  let side = gx - run.x0 < run.x1 - gx ? 0 : 1;
  if (Math.random() < 0.25) side = 1 - side;
  if (side === 0) run.shed0 += mass;
  else run.shed1 += mass;
  const stock = side === 0 ? run.shed0 : run.shed1;
  if (stock < 2) return;
  if (side === 0) run.shed0 = 0;
  else run.shed1 = 0;
  const { gw, cell } = sim.layout;
  const ex = side === 0 ? run.x0 - 1 : run.x1 + 1;
  const ey = side === 0 ? run.y0 : run.y1;
  const top = ey - Math.ceil(sim.hmax[band][ey * gw + (side === 0 ? run.x0 : run.x1)]) - 1;
  if (ex < 0 || ex >= gw || top < 0 || sim.lev[top * gw + ex] >= band) return;
  const i = addFlake(sim, MID, (ex + 0.5) * cell, (top + 0.5) * cell, band);
  if (i < 0) return;
  sim.fmass[i] = stock;
  sim.fr[i] *= 1.35;
  sim.fvy[i] = sim.fterm[i] * 0.3;
  sim.fvx[i] = (side === 0 ? -1 : 1) * sim.v0 * 0.18;
}

/** A grain that rolled off an edge falls on from there. */
export function drop(sim: SnowSim, gx: number, gy: number, band: number, mass: number) {
  const { cell } = sim.layout;
  const i = addFlake(sim, MID, (gx + 0.5) * cell, (gy + 0.5) * cell, band);
  if (i < 0) return;
  sim.fmass[i] = mass;
  sim.fvy[i] = sim.fterm[i] * 0.25;
  sim.famp[i] *= 0.3;
}

/** Where a grain comes to rest on a cap or in a gap. */
export function land(sim: SnowSim, i: number, gx: number, gy: number) {
  const { gw } = sim.layout;
  const band = sim.fband[i];
  let y = gy;
  while (y >= 0 && blocked(sim, y * gw + gx, band)) y--;
  if (y < 0) return;
  if (sim.groove[y * gw + gx] === band + 1) {
    deposit(sim, gx, y, band, sim.fmass[i]);
    return;
  }
  // On a cap the grain rolls down whichever side is lower, and off an edge it drops on as a flake.
  for (let step = 0; step < 12 && Math.random() > 0.12; step++) {
    const first = Math.random() < 0.5 ? -1 : 1;
    let moved = false;
    for (const dir of [first, -first]) {
      const nx = gx + dir;
      const ny = y + 1;
      if (nx < 0 || nx >= gw || ny >= sim.layout.gh) continue;
      const side = y * gw + nx;
      const down = ny * gw + nx;
      if (blocked(sim, side, band) || blocked(sim, down, band)) continue;
      if (sim.groove[down] === band + 1 || !supported(sim, down, band, false)) {
        drop(sim, nx, ny, band, sim.fmass[i]);
        return;
      }
      gx = nx;
      y = ny;
      moved = true;
      break;
    }
    if (!moved) break;
  }
  const c = y * gw + gx;
  // Find the ledge under the snow.
  let cc = c + gw;
  let rows = 1;
  const limit = Math.ceil(((CAP_BASE * sim.layout.s * sim.layout.cap) / sim.layout.cell) * 1.2) + 3;
  while (cc < sim.cells && rows <= limit && sim.lev[cc] < band) {
    if (!filled(sim, cc, band)) return;
    cc += gw;
    rows++;
  }
  if (cc >= sim.cells || sim.lev[cc] < band) return;
  const runId = sim.runOf[band][cc];
  if (runId < 0) return;
  if (rows <= sim.hmax[band][cc] + 0.5) deposit(sim, gx, y, band, sim.fmass[i]);
  else shed(sim, runId, gx, band, sim.fmass[i]);
}

export function stepFlakes(sim: SnowSim, dt: number) {
  const { gw, gh, cell, cw, ch } = sim.layout;
  const wind = sim.v0 * (0.06 * Math.sin(sim.time * 0.21) + 0.035 * Math.sin(sim.time * 0.67 + 1.3));
  const relax = Math.min(1, 2.6 * dt);
  for (let i = sim.n - 1; i >= 0; i--) {
    const kind = sim.fkind[i];
    const ph = sim.fph[i] + sim.ffreq[i] * dt;
    sim.fph[i] = ph;
    sim.fvy[i] += (sim.fterm[i] - sim.fvy[i]) * relax;
    sim.fvx[i] *= 1 - relax;
    const depth = kind === BACK ? 0.55 : kind === FRONT ? 1.5 : 1;
    const vx = wind * depth + sim.famp[i] * sim.ffreq[i] * Math.cos(ph) + sim.fvx[i];
    const x = sim.fx[i];
    const y = sim.fy[i];
    let nx = x + vx * dt;
    const ny = y + sim.fvy[i] * dt;
    if (kind === MID) {
      const band = sim.fband[i];
      const cgx = Math.floor(x / cell);
      const cgy = Math.floor(y / cell);
      const ngx = Math.floor(nx / cell);
      const ngy = Math.floor(ny / cell);
      if (cgy >= 0 && cgy < gh && ngx >= 0 && ngx < gw && ngx !== cgx && blocked(sim, cgy * gw + ngx, band)) nx = x;
      const gx = Math.floor(nx / cell);
      if (ngy >= 0 && ngy < gh && gx >= 0 && gx < gw) {
        const c = ngy * gw + gx;
        if (blocked(sim, c, band)) {
          land(sim, i, gx, Math.max(0, cgy));
          removeFlake(sim, i);
          continue;
        }
        if (sim.groove[c] === band + 1 && supported(sim, c, band, true)) {
          land(sim, i, gx, ngy);
          removeFlake(sim, i);
          continue;
        }
      }
    }
    const r = sim.fr[i];
    if (ny - r > ch || nx < -r * 4 || nx > cw + r * 4) {
      removeFlake(sim, i);
      continue;
    }
    sim.fx[i] = nx;
    sim.fy[i] = ny;
  }
}

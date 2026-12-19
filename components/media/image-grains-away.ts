import type { AwayOptions, GrainStyle } from "@/components/media/image-grains-math";
import { clamp01, reducedMotion } from "@/components/media/image-grains-math";
import {
  drawGrains,
  drawRemaining,
  makeGrains,
  makeScratch,
  snapshot,
  type Grain,
  type Snapshot,
} from "@/components/media/image-grains-snapshot";

/* ── removals: one call on any element ─────────────────── */

const DURATION: Record<GrainStyle, number> = { sand: 1000, burn: 1250, shatter: 1050, drain: 1000 };
const PAD = 150;
const BACK_SPEED = 1.3;

interface Run {
  el: HTMLElement;
  style: GrainStyle;
  shot: Snapshot;
  grains: Grain[];
  scratch: ReturnType<typeof makeScratch>;
  canvas: HTMLCanvasElement;
  dpr: number;
  t: number;
  dir: 1 | -1;
  duration: number;
  last: number;
  frame: number;
  visibility: string;
  mask: string;
  waiting: { dir: 1 | -1; resolve: (done: boolean) => void }[];
}

const runs = new WeakMap<HTMLElement, Run>();

let layer: HTMLDivElement | null = null;
function topLayer() {
  if (layer && layer.isConnected) return layer;
  layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483000;contain:layout style;overflow:clip;";
  document.body.appendChild(layer);
  return layer;
}

/** The mask that hides an element up to the front at time t, for elements drawn by the page itself (rows, cards, pictures from another origin). */
function frontMask(style: GrainStyle, t: number) {
  const p = clamp01(t / 0.58);
  const soft = 9;
  if (style === "sand") {
    const x = p * (100 + soft) - soft;
    return `linear-gradient(90deg, transparent ${x}%, #000 ${x + soft}%)`;
  }
  if (style === "burn") {
    const x = p * (100 + soft) - soft;
    return `linear-gradient(315deg, transparent ${x}%, #000 ${x + soft}%)`;
  }
  if (style === "shatter") {
    const x = p * (100 + soft) - soft;
    return `linear-gradient(0deg, transparent ${x}%, #000 ${x + soft}%)`;
  }
  const r = (1 - p) * (100 + soft);
  return `radial-gradient(farthest-corner, #000 ${Math.max(0, r - soft)}%, transparent ${r}%)`;
}

function paint(run: Run) {
  const { el, canvas, shot, dpr } = run;
  // Follow the element through scrolling and layout; if the app has already removed it, stay where it was.
  if (el.isConnected) {
    const rect = el.getBoundingClientRect();
    canvas.style.transform = `translate(${rect.left - PAD}px, ${rect.top - PAD}px)`;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, shot.w + PAD * 2, shot.h + PAD * 2);
  if (shot.sharp) {
    drawRemaining(ctx, shot, run.grains, run.t, PAD, PAD, run.scratch);
  } else {
    const m = run.t <= 0 ? run.mask : frontMask(run.style, run.t);
    el.style.setProperty("mask-image", m);
    el.style.setProperty("-webkit-mask-image", m);
  }
  drawGrains(ctx, run.grains, run.style, run.t, shot, PAD, PAD);
}

function settle(run: Run, done: boolean, dir: 1 | -1) {
  const ready = run.waiting.filter((w) => w.dir === dir);
  run.waiting = run.waiting.filter((w) => w.dir !== dir);
  ready.forEach((w) => w.resolve(done));
}

function tick(run: Run, now: number) {
  const dt = Math.min(48, now - run.last);
  run.last = now;
  run.t += (run.dir * dt * (run.dir < 0 ? BACK_SPEED : 1)) / run.duration;
  if (run.dir > 0 && run.t >= 1) {
    run.t = 1;
    paint(run);
    run.canvas.remove();
    run.frame = 0;
    settle(run, true, 1);
    return;
  }
  if (run.dir < 0 && run.t <= 0) {
    run.t = 0;
    run.canvas.remove();
    run.el.style.visibility = run.visibility;
    run.el.style.setProperty("mask-image", run.mask);
    run.el.style.setProperty("-webkit-mask-image", run.mask);
    runs.delete(run.el);
    run.frame = 0;
    settle(run, true, -1);
    return;
  }
  paint(run);
  run.frame = requestAnimationFrame((n) => tick(run, n));
}

function start(run: Run) {
  if (!run.canvas.isConnected) topLayer().appendChild(run.canvas);
  if (run.frame) return;
  run.last = performance.now();
  run.frame = requestAnimationFrame((n) => tick(run, n));
}

function fade(el: HTMLElement, out: boolean) {
  const anim = el.animate([{ opacity: out ? 1 : 0 }, { opacity: out ? 0 : 1 }], { duration: 160, easing: "ease-out", fill: "forwards" });
  return anim.finished.then(() => {
    if (!out) anim.cancel();
    return true;
  });
}

const faded = new WeakSet<HTMLElement>();

/**
 * Plays a removal on any element and resolves true once it has gone (it stays hidden in the page until you remove it
 * from your state), or false if undoAway turned it back first.
 */
export function playAway(el: HTMLElement | null | undefined, style: GrainStyle, options: AwayOptions = {}): Promise<boolean> {
  if (!el) return Promise.resolve(false);
  if (reducedMotion()) {
    faded.add(el);
    return fade(el, true);
  }
  let run = runs.get(el);
  if (!run) {
    const shot = snapshot(el);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((shot.w + PAD * 2) * dpr);
    canvas.height = Math.round((shot.h + PAD * 2) * dpr);
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${shot.w + PAD * 2}px;height:${shot.h + PAD * 2}px;will-change:transform;`;
    const base = DURATION[style] * (shot.h < 90 ? 0.6 : 1);
    run = {
      el,
      style,
      shot,
      grains: makeGrains(shot, style),
      scratch: makeScratch(shot),
      canvas,
      dpr,
      t: 0,
      dir: 1,
      duration: options.duration ?? base,
      last: 0,
      frame: 0,
      visibility: el.style.visibility,
      mask: el.style.getPropertyValue("mask-image"),
      waiting: [],
    };
    runs.set(el, run);
    topLayer().appendChild(canvas);
    paint(run);
    // Drawn pictures take over from the element in the same frame, so nothing blinks.
    if (shot.sharp) el.style.visibility = "hidden";
  } else if (run.dir === 1 && run.t >= 1) {
    return Promise.resolve(true);
  }
  run.dir = 1;
  settle(run, false, -1);
  const r = run;
  const done = new Promise<boolean>((resolve) => r.waiting.push({ dir: 1, resolve }));
  start(run);
  return done;
}

/** Plays back whatever removal ran on the element, from wherever it is, and shows it again. Resolves true once it's back. */
export function undoAway(el: HTMLElement | null | undefined): Promise<boolean> {
  if (!el) return Promise.resolve(false);
  if (faded.has(el)) {
    faded.delete(el);
    return fade(el, false);
  }
  const run = runs.get(el);
  if (!run) return Promise.resolve(false);
  run.dir = -1;
  settle(run, false, 1);
  const done = new Promise<boolean>((resolve) => run.waiting.push({ dir: -1, resolve }));
  start(run);
  return done;
}

/** True while the element has been removed (or is being removed) and not brought back. */
export function isAway(el: HTMLElement | null | undefined) {
  if (!el) return false;
  if (faded.has(el)) return true;
  const run = runs.get(el);
  return !!run && run.dir === 1;
}

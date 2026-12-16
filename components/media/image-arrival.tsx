"use client";

/* ─────────────────────────────────────────────────────────
 * IMAGE ARRIVAL: what the four reveals share.
 *
 * A reveal follows your app's real state, never a timer: it
 * waits while `status` is "generating", and it only plays once
 * `status` is "ready" and the picture has actually loaded and
 * decoded. An image that was already there when the page loaded
 * is simply shown. "error", or a picture that fails to load,
 * shows a failure with Try again.
 * ───────────────────────────────────────────────────────── */

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { NumberRoll } from "@/components/ui/number-roll";

export type GenerationStatus = "generating" | "ready" | "error";

export interface RevealLabels {
  generating?: string;
  ready?: string;
  failed?: string;
  retry?: string;
}

export interface RevealProps {
  /** The generated image. It can arrive before or with status "ready". */
  src?: string;
  /** Your generation's real state. */
  status: GenerationStatus;
  /** 0 to 1, if your API reports it. Without it no figure is shown and nothing pretends to know. */
  progress?: number;
  alt: string;
  /** Pass "anonymous" when your image host sends CORS headers (needed for pixel effects; others work without). */
  crossOrigin?: "anonymous" | "use-credentials";
  /** Called once the reveal has played (or the image is shown). */
  onReady?: () => void;
  /** Shows Try again on failure. */
  onRetry?: () => void;
  labels?: RevealLabels;
  /** Size the frame here, e.g. "aspect-square w-72". */
  className?: string;
}

export type ArrivalPhase = "waiting" | "revealing" | "shown" | "error";

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
export const useReducedMotion = () => React.useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

/** The phase a reveal is in, and the handlers its <img> needs. Call `finish` when the reveal has played. */
export function useArrival(src: string | undefined, status: GenerationStatus, onReady?: () => void) {
  const [loaded, setLoaded] = React.useState<string | null>(null);
  const [broken, setBroken] = React.useState<string | null>(null);
  const [played, setPlayed] = React.useState<string | null>(null);
  // Only an image seen generating in this mount is revealed; one that was already there is just shown.
  const [armed, setArmed] = React.useState(status === "generating");
  const [seen, setSeen] = React.useState(status);
  if (status !== seen) {
    setSeen(status);
    if (status === "generating") {
      setArmed(true);
      setPlayed(null);
    }
  }

  const failed = status === "error" || (status === "ready" && !!src && broken === src);
  const arrived = status === "ready" && !!src && loaded === src;
  const phase: ArrivalPhase = failed ? "error" : !arrived ? "waiting" : !armed || played === src ? "shown" : "revealing";

  const ready = React.useRef(onReady);
  React.useLayoutEffect(() => {
    ready.current = onReady;
  });
  React.useEffect(() => {
    if (phase === "shown") ready.current?.();
  }, [phase]);

  const settle = React.useCallback(
    (img: HTMLImageElement) => {
      const url = src ?? null;
      (img.decode ? img.decode() : Promise.resolve()).catch(() => undefined).then(() => setLoaded(url));
    },
    [src],
  );
  const onLoad = (event: React.SyntheticEvent<HTMLImageElement>) => settle(event.currentTarget);
  const onError = () => setBroken(src ?? null);
  // A server-rendered image can finish loading before React attaches onLoad; catch that when the element arrives.
  const imageRef = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (!img || !img.complete) return;
      if (img.naturalWidth) settle(img);
      else setBroken(src ?? null);
    },
    [settle, src],
  );
  const finish = React.useCallback(() => setPlayed(src ?? null), [src]);
  return { phase, onLoad, onError, imageRef, finish };
}

/** Two frames later, so a starting state is painted before it changes. */
export function useNextFrame(active: boolean) {
  const [go, setGo] = React.useState(false);
  if (!active && go) setGo(false);
  React.useEffect(() => {
    if (!active) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setGo(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [active]);
  return active && go;
}

/* ── the wait ─────────────────────────────────────────────
 * Each reveal draws its own wait on a canvas. The loop below is
 * shared: it sizes the canvas to the figure (2x at most), reads
 * the theme's colours (and again when the theme changes), runs
 * only while the figure is on screen, and with reduced motion
 * draws one still frame. A painter gets the canvas once and
 * returns the function that draws time t (seconds).
 * ───────────────────────────────────────────────────────── */

export type RGB = [number, number, number];
export interface WaitScene {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  dpr: number;
  /** Any CSS colour ("var(--chart-1)", "currentColor") as resolved on the figure, in sRGB. */
  colour: (css: string) => RGB;
}
export type WaitPainter = (scene: WaitScene) => (t: number) => void;

export const rgba = ([r, g, b]: RGB, a = 1) => `rgba(${r},${g},${b},${a})`;

/** Draws `painter` on the returned canvas while `active`. The first frame is drawn before the browser paints. */
export function useWaitCanvas(active: boolean, reduced: boolean, figure: React.RefObject<HTMLElement | null>, painter: WaitPainter) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const el = canvas.current;
    const box = figure.current;
    if (!active || !el || !box) return;
    // Colours resolve through a probe (any colour syntax the theme uses) and a 1px canvas (any colour space to sRGB).
    const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const probe = document.createElement("span");
    probe.style.display = "none";
    const colour = (css: string): RGB => {
      probe.style.color = css;
      box.appendChild(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      if (!pixel) return [128, 128, 128];
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = resolved;
      pixel.fillRect(0, 0, 1, 1);
      const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data;
      return [r, g, b];
    };
    const run: { draw: ((t: number) => void) | null; frame: number; visible: boolean; size: string } = { draw: null, frame: 0, visible: true, size: "" };
    const start = performance.now();
    const setup = (force: boolean) => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!force && run.size === `${w}x${h}x${dpr}`) return;
      run.size = `${w}x${h}x${dpr}`;
      const ctx = w && h ? el.getContext("2d") : null;
      if (!ctx) {
        run.draw = null;
        return;
      }
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      run.draw = painter({ ctx, w, h, dpr, colour });
      run.draw(reduced ? 2.5 : (performance.now() - start) / 1000);
    };
    const loop = (now: number) => {
      run.draw?.((now - start) / 1000);
      run.frame = requestAnimationFrame(loop);
    };
    const play = () => {
      cancelAnimationFrame(run.frame);
      run.frame = run.visible && !reduced ? requestAnimationFrame(loop) : 0;
    };
    setup(true);
    play();
    const io = new IntersectionObserver(([entry]) => {
      run.visible = entry.isIntersecting;
      play();
    });
    io.observe(box);
    const ro = new ResizeObserver(() => setup(false));
    ro.observe(box);
    const theme = new MutationObserver(() => setup(true));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    return () => {
      cancelAnimationFrame(run.frame);
      run.frame = 0;
      io.disconnect();
      ro.disconnect();
      theme.disconnect();
    };
  }, [active, reduced, figure, painter]);
  return canvas;
}

/** The figure's progress, in a small tag at its foot, only when your API reports a number. */
export function ProgressTag({ progress, label }: { progress?: number; label: string }) {
  if (progress == null || !Number.isFinite(progress)) return null;
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <span className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex h-6 items-center gap-1.5 rounded-full bg-background/90 px-2.5 text-[11.5px] font-medium text-foreground ring-1 ring-border tabular-nums">
      {label}
      <span aria-hidden="true" className="text-muted-foreground">
        <NumberRoll value={pct} suffix="%" duration={500} />
      </span>
    </span>
  );
}

/** What a failed generation shows: what happened, and Try again when the app can retry. */
export function ErrorFace({ labels, onRetry }: { labels?: RevealLabels; onRetry?: () => void }) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-muted p-6 text-center">
      <p className="max-w-[16rem] text-[13px] leading-snug text-muted-foreground">{labels?.failed ?? "This image couldn’t be created."}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-background px-3 text-[12.5px] font-medium text-foreground ring-1 ring-border transition-[background-color,scale] duration-150 hover:bg-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          {labels?.retry ?? "Try again"}
        </button>
      )}
    </div>
  );
}

/** The sentence a screen reader hears when the phase changes. */
export function Announce({ phase, labels }: { phase: ArrivalPhase; labels?: RevealLabels }) {
  const text = phase === "waiting" ? labels?.generating ?? "Generating image" : phase === "error" ? labels?.failed ?? "This image couldn’t be created." : labels?.ready ?? "Image ready";
  return (
    <span role="status" className="sr-only">
      {text}
    </span>
  );
}

/** The frame: full width unless your className sets one (the default has no specificity, so any width class wins). */
export const frameClass = (className = "") => `relative isolate [:where(&)]:w-full overflow-hidden rounded-[18px] bg-muted ${className}`;

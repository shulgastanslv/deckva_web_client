"use client";

/* ─────────────────────────────────────────────────────────
 * IMAGE CROP: frame it, straighten it, get exact pixels back
 *
 * A fixed window over the photo, the photo moving under it: drag
 * to place it, wheel or pinch to zoom, pick an aspect and the
 * window reshapes. Straighten with the dial and the photo turns
 * under the window while zooming itself just enough that no
 * corner ever shows empty. Every change reports the crop in the
 * image's own pixels; cropImage() turns that into a Blob.
 * ───────────────────────────────────────────────────────── */

import * as React from "react";
import type { CropArea } from "@/components/media/image-crop-encode";
import {
  clampPan,
  coverScale,
  createSpring,
  projectInertia,
  rubberBand,
  type Spring,
} from "@/components/media/image-crop-math";
import { ImageCropChrome, ImageCropStage, TICK } from "@/components/media/image-crop-chrome";

export type { CropArea };
export { cropImage } from "@/components/media/image-crop-encode";

export interface CropAspect {
  label: string;
  /** Width over height, or null for the image's own shape. */
  value: number | null;
}

export interface ImageCropProps {
  src: string;
  alt: string;
  aspects?: CropAspect[];
  /** Index into aspects to start with. */
  defaultAspect?: number;
  /** Called with the crop each time a change settles (and once the image has loaded). */
  onChange?: (area: CropArea) => void;
  crossOrigin?: "anonymous" | "use-credentials";
  maxZoom?: number;
  labels?: { straighten?: string; rotateLeft?: string; rotateRight?: string; reset?: string; frame?: string };
  /** Fired after the crop UI is reset to the full original frame. */
  onReset?: () => void;
  className?: string;
}

const ASPECTS: CropAspect[] = [
  { label: "Original", value: null },
  { label: "1:1", value: 1 },
  { label: "4:5", value: 4 / 5 },
  { label: "16:9", value: 16 / 9 },
];
const SNAP = { stiffness: 380, damping: 38 };
const DEG = Math.PI / 180;

export function ImageCrop({
  src,
  alt,
  aspects = ASPECTS,
  defaultAspect = 0,
  onChange,
  onReset,
  crossOrigin,
  maxZoom = 5,
  labels,
  className = "",
}: ImageCropProps) {
  const stage = React.useRef<HTMLDivElement>(null);
  const photo = React.useRef<HTMLImageElement | null>(null);
  const dial = React.useRef<HTMLDivElement>(null);
  const dialText = React.useRef<HTMLSpanElement>(null);
  const [aspect, setAspect] = React.useState(defaultAspect);
  const [natural, setNatural] = React.useState<{ w: number; h: number; src: string } | null>(null);
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const [busy, setBusy] = React.useState(false);
  const [quarter, setQuarter] = React.useState(0);
  const st = React.useRef({ w: 1, h: 1, W: 1, H: 1, fine: 0, quarter: 0, settle: 0, src: "" });
  const springs = React.useRef<{ x: Spring; y: Spring; z: Spring } | null>(null);
  const changed = React.useRef(onChange);
  React.useLayoutEffect(() => {
    changed.current = onChange;
  });
  // The window: as large as fits the stage at the chosen aspect.
  const ratio =
    aspects[aspect]?.value ??
    (natural ? (quarter % 2 ? natural.h / natural.w : natural.w / natural.h) : 1);
  const pad = 24;
  const fitW = Math.max(1, Math.min(size.w - pad * 2, (size.h - pad * 2) * ratio));
  const fitH = fitW / ratio;

  const theta = () => (st.current.quarter * 90 + st.current.fine) * DEG;

  const paint = React.useCallback(() => {
    const sp = springs.current;
    if (!sp || !photo.current) return;
    const { w, h, fine, quarter: q } = st.current;
    photo.current.style.width = `${w}px`;
    photo.current.style.height = `${h}px`;
    photo.current.style.transform = `translate(-50%, -50%) translate3d(${sp.x.get()}px, ${sp.y.get()}px, 0) rotate(${q * 90 + fine}deg) scale(${sp.z.get()})`;
    if (dial.current) dial.current.style.transform = `translateX(${-fine * TICK}px)`;
    if (dialText.current)
      dialText.current.textContent = `${fine > 0 ? "+" : fine < 0 ? "−" : ""}${Math.abs(fine).toFixed(1)}°`;
  }, []);

  const report = React.useCallback(() => {
    const sp = springs.current;
    if (!sp) return;
    const { w, h, W, H } = st.current;
    const t = theta();
    const z = sp.z.getTarget();
    const px = sp.x.getTarget();
    const py = sp.y.getTarget();
    const u = (-px * Math.cos(t) - py * Math.sin(t)) / z;
    const v = (px * Math.sin(t) - py * Math.cos(t)) / z;
    const width = W / z;
    const height = H / z;
    const centerX = w / 2 + u;
    const centerY = h / 2 + v;
    changed.current?.({
      x: centerX - width / 2,
      y: centerY - height / 2,
      width,
      height,
      rotation: st.current.quarter * 90 + st.current.fine,
      centerX,
      centerY,
    });
  }, []);

  /** Re-fits zoom and pan to the window after anything changed, animated unless told otherwise. */
  const settle = React.useCallback(
    (animate = true) => {
      const sp = springs.current;
      if (!sp) return;
      const { w, h, W, H } = st.current;
      const t = theta();
      const min = coverScale(w, h, W, H, t);
      const z = Math.max(min, Math.min(min * maxZoom, sp.z.getTarget()));
      const p = clampPan(sp.x.getTarget(), sp.y.getTarget(), w, h, W, H, t, z);
      if (animate) {
        sp.z.set(z);
        sp.x.set(p.x);
        sp.y.set(p.y);
      } else {
        sp.z.jump(z);
        sp.x.jump(p.x);
        sp.y.jump(p.y);
      }
      report();
    },
    [maxZoom, report],
  );

  // Measure the stage.
  React.useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setSize((s) =>
        s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight },
      ),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A new image starts covered, centred, unturned.
  const loaded = React.useCallback((img: HTMLImageElement) => {
    // Once per picture: the attach check and onLoad can both see a cached image.
    if (st.current.src === img.src) return;
    st.current.src = img.src;
    st.current.w = img.naturalWidth;
    st.current.h = img.naturalHeight;
    st.current.fine = 0;
    st.current.quarter = 0;
    // A new picture starts from rest, not from the last one's zoom and place.
    springs.current?.z.jump(1);
    springs.current?.x.jump(0);
    springs.current?.y.jump(0);
    setQuarter(0);
    setNatural((n) =>
      n && n.w === img.naturalWidth && n.h === img.naturalHeight && n.src === img.src
        ? n
        : { w: img.naturalWidth, h: img.naturalHeight, src: img.src },
    );
  }, []);
  const onLoad = (event: React.SyntheticEvent<HTMLImageElement>) => loaded(event.currentTarget);
  // A server-rendered photo can finish loading before React attaches onLoad; catch that when the element arrives.
  const photoRef = React.useCallback(
    (img: HTMLImageElement | null) => {
      photo.current = img;
      if (img?.complete && img.naturalWidth) loaded(img);
    },
    [loaded],
  );

  // The window changed size (aspect, stage, quarter turn): keep the picture covering it.
  React.useEffect(() => {
    if (!natural || !size.w) return;
    st.current.W = fitW;
    st.current.H = fitH;
    springs.current ??= {
      x: createSpring(0, SNAP, paint, 0.05),
      y: createSpring(0, SNAP, paint, 0.05),
      z: createSpring(1, SNAP, paint, 0.0005),
    };
    const first = springs.current.z.getTarget() === 1 && springs.current.x.getTarget() === 0;
    if (first) springs.current.z.jump(coverScale(natural.w, natural.h, fitW, fitH, theta()));
    settle(!first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [natural, fitW, fitH, settle]);

  /* ── gestures ─────────────────────────────────────────── */

  const g = React.useRef({
    points: new Map<number, { x: number; y: number }>(),
    x0: 0,
    y0: 0,
    px: 0,
    py: 0,
    z: 1,
    dist: 0,
    samples: [] as { x: number; y: number; t: number }[],
  });

  const zoomTo = (z: number, cx: number, cy: number, animate: boolean) => {
    const sp = springs.current;
    if (!sp) return;
    const { w, h, W, H } = st.current;
    const t = theta();
    const min = coverScale(w, h, W, H, t);
    const z0 = sp.z.getTarget();
    const z1 = Math.max(min, Math.min(min * maxZoom, z));
    // Keep the point under the pointer still: offsets are measured from the stage centre.
    const nx = sp.x.getTarget() + (cx - sp.x.getTarget()) * (1 - z1 / z0);
    const ny = sp.y.getTarget() + (cy - sp.y.getTarget()) * (1 - z1 / z0);
    const p = clampPan(nx, ny, w, h, W, H, t, z1);
    if (animate) {
      sp.z.set(z1);
      sp.x.set(p.x);
      sp.y.set(p.y);
    } else {
      sp.z.jump(z1);
      sp.x.jump(p.x);
      sp.y.jump(p.y);
    }
  };

  // Wheel zooms at the pointer; a quiet moment afterwards reports the crop.
  React.useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const r = el.getBoundingClientRect();
      const z = springs.current?.z.getTarget() ?? 1;
      zoomTo(
        z * Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.002)),
        event.clientX - r.left - r.width / 2,
        event.clientY - r.top - r.height / 2,
        false,
      );
      window.clearTimeout(st.current.settle);
      st.current.settle = window.setTimeout(report, 220);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const sp = springs.current;
    if (!sp) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const s = g.current;
    s.points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    s.px = sp.x.get();
    s.py = sp.y.get();
    s.z = sp.z.get();
    sp.x.jump(s.px);
    sp.y.jump(s.py);
    if (s.points.size === 2) {
      const [a, b] = [...s.points.values()];
      s.dist = Math.hypot(a.x - b.x, a.y - b.y);
      s.x0 = (a.x + b.x) / 2;
      s.y0 = (a.y + b.y) / 2;
    } else {
      s.x0 = event.clientX;
      s.y0 = event.clientY;
    }
    s.samples = [{ x: event.clientX, y: event.clientY, t: event.timeStamp }];
    setBusy(true);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const sp = springs.current;
    const s = g.current;
    if (!sp || !s.points.has(event.pointerId)) return;
    s.points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const { w, h, W, H } = st.current;
    const t = theta();
    if (s.points.size >= 2) {
      const [a, b] = [...s.points.values()];
      const r = stage.current!.getBoundingClientRect();
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const min = coverScale(w, h, W, H, t);
      const z = Math.max(
        min * 0.9,
        Math.min(min * maxZoom * 1.1, (s.z * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(1, s.dist)),
      );
      const cx = s.x0 - r.left - r.width / 2;
      const cy = s.y0 - r.top - r.height / 2;
      sp.z.jump(z);
      sp.x.jump(s.px + (cx - s.px) * (1 - z / s.z) + (mx - s.x0));
      sp.y.jump(s.py + (cy - s.py) * (1 - z / s.z) + (my - s.y0));
      return;
    }
    s.samples.push({ x: event.clientX, y: event.clientY, t: event.timeStamp });
    while (s.samples.length > 2 && event.timeStamp - s.samples[0].t > 100) s.samples.shift();
    const want = { x: s.px + event.clientX - s.x0, y: s.py + event.clientY - s.y0 };
    const z = sp.z.get();
    const inside = clampPan(want.x, want.y, w, h, W, H, t, z);
    // Past the edge it gives, it doesn't stop.
    sp.x.jump(inside.x + rubberBand(want.x - inside.x, W));
    sp.y.jump(inside.y + rubberBand(want.y - inside.y, H));
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const sp = springs.current;
    const s = g.current;
    if (!sp || !s.points.has(event.pointerId)) return;
    s.points.delete(event.pointerId);
    if (s.points.size) {
      const [p] = [...s.points.values()];
      s.x0 = p.x;
      s.y0 = p.y;
      s.px = sp.x.get();
      s.py = sp.y.get();
      s.z = sp.z.get();
      return;
    }
    const first = s.samples[0];
    const end = s.samples[s.samples.length - 1];
    const fresh = event.timeStamp - end.t < 100;
    const span = Math.max(1, end.t - first.t);
    sp.x.set(projectInertia(sp.x.get(), fresh ? (end.x - first.x) / span : 0, 0.2));
    sp.y.set(projectInertia(sp.y.get(), fresh ? (end.y - first.y) / span : 0, 0.2));
    settle();
    setBusy(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const sp = springs.current;
    if (!sp) return;
    const step = event.shiftKey ? 40 : 10;
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        sp.x.set(sp.x.getTarget() + step);
        settle();
        return;
      case "ArrowRight":
        event.preventDefault();
        sp.x.set(sp.x.getTarget() - step);
        settle();
        return;
      case "ArrowUp":
        event.preventDefault();
        sp.y.set(sp.y.getTarget() + step);
        settle();
        return;
      case "ArrowDown":
        event.preventDefault();
        sp.y.set(sp.y.getTarget() - step);
        settle();
        return;
      case "+":
      case "=":
      case "-":
        event.preventDefault();
        zoomTo(sp.z.getTarget() * (event.key === "-" ? 1 / 1.25 : 1.25), 0, 0, true);
        report();
        return;
    }
  };

  /* ── straighten dial ──────────────────────────────────── */

  const dialDrag = React.useRef({ on: false, x: 0, from: 0 });
  const setFine = (deg: number) => {
    // A soft detent at level.
    const d = Math.abs(deg) < 0.6 ? 0 : Math.max(-45, Math.min(45, deg));
    st.current.fine = Math.round(d * 10) / 10;
    settle(false);
    paint();
  };
  const onDialDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dialDrag.current = { on: true, x: event.clientX, from: st.current.fine };
    setBusy(true);
  };
  const onDialMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dialDrag.current.on) return;
    setFine(dialDrag.current.from - (event.clientX - dialDrag.current.x) / TICK);
  };
  const onDialUp = () => {
    if (!dialDrag.current.on) return;
    dialDrag.current.on = false;
    setBusy(false);
    report();
  };
  const onDialKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 5 : 0.5;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        event.preventDefault();
        setFine(st.current.fine - step);
        report();
        return;
      case "ArrowRight":
      case "ArrowUp":
        event.preventDefault();
        setFine(st.current.fine + step);
        report();
        return;
      case "Home":
        event.preventDefault();
        setFine(0);
        report();
        return;
    }
  };

  const turn = (dir: 1 | -1) => {
    st.current.quarter = (st.current.quarter + dir + 4) % 4;
    setQuarter(st.current.quarter);
    settle();
  };
  const reset = () => {
    st.current.fine = 0;
    st.current.quarter = 0;
    setQuarter(0);
    setAspect(0);
    if (springs.current) {
      springs.current.z.set(0.0001);
      springs.current.x.set(0);
      springs.current.y.set(0);
    }
    settle();
    onReset?.();
  };

  const ticks = React.useMemo(() => Array.from({ length: 91 }, (_, i) => i - 45), []);

  return (
    <div className={`flex [:where(&)]:w-full flex-col gap-3 ${className}`}>
      <ImageCropStage
        stage={stage}
        photoRef={photoRef}
        src={src}
        alt={alt}
        labels={labels}
        crossOrigin={crossOrigin}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
        onLoad={onLoad}
        natural={natural}
        fitW={fitW}
        fitH={fitH}
        busy={busy}
      />

      <ImageCropChrome
        labels={labels}
        dialText={dialText}
        dial={dial}
        ticks={ticks}
        aspect={aspect}
        aspects={aspects}
        setAspect={setAspect}
        onDialDown={onDialDown}
        onDialMove={onDialMove}
        onDialUp={onDialUp}
        onDialKey={onDialKey}
        fine={() => st.current.fine}
        turn={turn}
        reset={reset}
      />
    </div>
  );
}
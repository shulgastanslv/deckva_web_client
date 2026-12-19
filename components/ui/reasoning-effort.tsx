"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils";
import s from "./ReasoningEffort.module.css";
import {
  MODEL,
  STOPS,
  STOP_IDS,
  TRACK,
  HEIGHT,
  RADIUS,
  BUMP_H,
  REST_W,
  DRAG_W,
  REST_H,
  EDGE_PAD,
  clamp,
  centerFor,
  tickHeight,
  easeOut,
  toIndex,
  shellPath,
} from "@/components/ui/reasoning-effort-geom";

const STOPS = ["Low", "Medium", "High", "Extra High"] as const;
const STOP_IDS = ["low", "medium", "high", "xhigh"] as const;

/** The four effort levels, as ids. */
export type ReasoningEffortLevel = (typeof STOP_IDS)[number];

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function ReasoningEffort({
  value,
  defaultValue,
  onChange,
  stops = STOPS,
  prefix = MODEL,
  ariaLabel = "Reasoning effort",
  disabled = false,
  persistentLabel = false,
  showLabel = true,
  className,
}: {
  /** Controlled level, as an id, a stop label, or a stop index. */
  value?: number | string;
  /** Starting level when uncontrolled. Defaults to the second stop. */
  defaultValue?: number | string;
  /** Called once the slider settles on a different level. */
  onChange?: (level: string, index: number) => void;
  /** Stop labels. Defaults to Low / Medium / High / Extra High. */
  stops?: readonly string[];
  /** Bright text beside the active stop. Empty hides it. */
  prefix?: string;
  ariaLabel?: string;
  disabled?: boolean;
  /** Keep the active label visible when the thumb is at rest. */
  persistentLabel?: boolean;
  /** Draw the stop name above the thumb. Off when the value lives in a field label. */
  showLabel?: boolean;
  className?: string;
} = {}) {
  const stopLabels = stops.length > 0 ? stops : STOPS;
  const maxIndex = stopLabels.length - 1;
  const initial = toIndex(value ?? defaultValue, Math.min(1, maxIndex), maxIndex, STOP_IDS, stopLabels);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(initial);
  const displayRef = useRef(initial);
  const openRef = useRef(0);
  const draggingRef = useRef(false);
  const settledRef = useRef(initial);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const stopsRef = useRef(stopLabels);
  stopsRef.current = stopLabels;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const [settle, setSettle] = useState(0);
  const [display, setDisplay] = useState(initial);
  const [open, setOpen] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [textW, setTextW] = useState(64);
  const plateauTarget = plateauFor(textW);
  const plateauRef = useRef(plateauTarget);
  const [plateauW, setPlateauW] = useState(plateauTarget);
  const revealRef = useRef(0);
  const [reveal, setReveal] = useState(0);
  const gradId = useId().replace(/:/g, "");

  useIsoLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const read = () => {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const toOpen = dragging ? 1 : 0;
    const fromOpen = openRef.current;
    const fromValue = displayRef.current;
    const targetValue = dragging ? fromValue : Math.round(valueRef.current);
    if (reduce) {
      openRef.current = toOpen;
      setOpen(toOpen);
      if (!dragging) {
        valueRef.current = targetValue;
        displayRef.current = targetValue;
        setDisplay(targetValue);
      }
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 220);
      const e = easeOut(t);
      const nextOpen = fromOpen + (toOpen - fromOpen) * e;
      openRef.current = nextOpen;
      setOpen(nextOpen);
      if (!dragging) {
        const nextValue = fromValue + (targetValue - fromValue) * e;
        displayRef.current = nextValue;
        setDisplay(nextValue);
        if (t === 1) {
          valueRef.current = targetValue;
          displayRef.current = targetValue;
        }
      }
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [dragging, settle]);

  /* A new controlled value glides to its stop, like a released drag. */
  const controlled =
    value === undefined
      ? null
      : toIndex(value, Math.min(1, maxIndex), maxIndex, STOP_IDS, stopLabels);
  useEffect(() => {
    if (controlled === null || draggingRef.current) return;
    settledRef.current = controlled;
    if (Math.round(valueRef.current) === controlled && displayRef.current === controlled) return;
    valueRef.current = controlled;
    setSettle((n) => n + 1);
  }, [controlled]);

  /** Reports a settled level once, only when it actually changed. */
  function report(next: number) {
    if (next === settledRef.current) return;
    settledRef.current = next;
    const labels = stopsRef.current;
    onChangeRef.current?.(labels[next] ?? String(next), next);
  }

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = plateauRef.current;
    const to = plateauTarget;
    if (reduce || Math.abs(to - from) < 0.3) {
      plateauRef.current = to;
      setPlateauW(to);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 90);
      const next = from + (to - from) * easeOut(t);
      plateauRef.current = next;
      setPlateauW(next);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [plateauTarget]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = persistentLabel || dragging ? 1 : 0;
    const from = revealRef.current;
    if (reduce) {
      revealRef.current = to;
      setReveal(to);
      return;
    }
    const delay = dragging ? 85 : 0;
    const dur = dragging ? 132 : 90;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = now - start - delay;
      if (elapsed < 0) {
        raf = requestAnimationFrame(step);
        return;
      }
      const t = Math.min(1, elapsed / dur);
      const next = from + (to - from) * easeOut(t);
      revealRef.current = next;
      setReveal(next);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [dragging, persistentLabel]);

  function commit(next: number) {
    valueRef.current = next;
    displayRef.current = next;
    setDisplay(next);
  }

  function valueFrom(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    const count = stopsRef.current.length;
    if (!rect || rect.width <= 0) return valueRef.current;
    const scale = rect.width / TRACK;
    const radius = RADIUS * scale;
    const t = (clientX - rect.left - radius) / Math.max(1, rect.width - radius * 2);
    return clamp(t * Math.max(1, count - 1), 0, count - 1);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (disabledRef.current || event.button !== 0) return;
    draggingRef.current = true;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Pointer capture needs a trusted event. */
    }
    setDragging(true);
    commit(valueFrom(event.clientX));
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    commit(valueFrom(event.clientX));
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      /* Ignore when the event was not trusted. */
    }
    setDragging(false);
    report(Math.round(valueRef.current));
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (disabledRef.current) return;
    const max = stopsRef.current.length - 1;
    const current = Math.round(valueRef.current);
    let next = current;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(max, current + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(0, current - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = max;
    else return;
    event.preventDefault();
    commit(next);
    report(next);
  }

  const center = centerFor(display, stopLabels.length);
  const thumbW = REST_W + (DRAG_W - REST_W) * open;
  const thumbH = REST_H;
  const outerPad = EDGE_PAD;
  let thumbLeft = center - thumbW / 2;
  let thumbRight = thumbLeft + thumbW;
  if (thumbLeft < outerPad) {
    thumbLeft = outerPad;
    thumbRight = thumbLeft + thumbW;
  }
  if (thumbRight > TRACK - outerPad) {
    thumbRight = TRACK - outerPad;
    thumbLeft = thumbRight - thumbW;
  }
  const fillW = Math.min(TRACK, thumbRight + EDGE_PAD);
  const active = Math.min(maxIndex, Math.max(0, Math.round(display)));
  const level = stopLabels[active] ?? "";
  const plateau = shellGeom(center, plateauW);
  const plateauLabelX =
    (plateau.topL + plateau.topR) / 2 + (plateau.insetL - plateau.insetR) / 2;
  const labelX = prefix ? plateauLabelX : center;
  const pct = (x: number) => `${(x / TRACK) * 100}%`;

  useIsoLayoutEffect(() => {
    const w = labelRef.current?.getBoundingClientRect().width ?? 0;
    if (w > 0 && Math.abs(w - textW) > 0.4) setTextW(w);
  }, [level, theme, textW]);

  return (
    <div
      ref={rootRef}
      className={cn("w-full", s.root, className)}
      data-theme={theme}
      data-dragging={dragging ? "true" : "false"}
      data-disabled={disabled ? "true" : "false"}
    >
      <svg
        className={s.shell}
        viewBox={`0 0 ${TRACK} ${BUMP_H + HEIGHT}`}
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--ss-shell)" />
            <stop offset="1" stopColor="var(--ss-shell-2)" />
          </linearGradient>
        </defs>
        <path
          d={shellPath(center, open, plateauW)}
          fill={`url(#${gradId})`}
          stroke="var(--ss-line)"
          strokeWidth="0.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          opacity={0}
        />
      </svg>
      {showLabel ? (
      <div
        ref={labelRef}
        className={s.label}
        style={{
          left: pct(labelX),
          opacity: reveal,
          filter: reveal > 0.98 ? undefined : `blur(${((1 - reveal) * 3).toFixed(2)}px)`,
          transform: `translate(-50%, ${3 * (1 - open)}px)`,
        }}
      >
        <span key={level} className={s.swap}>
          {prefix ? <span className={s.current}>{prefix}</span> : null}
          <span className={prefix ? s.next : s.current}>{level}</span>
        </span>
      </div>
      ) : null}
      <div
        ref={trackRef}
        className={s.track}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        aria-valuemin={0}
        aria-valuemax={maxIndex}
        aria-valuenow={active}
        aria-valuetext={prefix ? `${prefix} ${level}` : level}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <div className={s.fill} style={{ width: pct(fillW) }} />
        <div
          className={s.thumb}
          style={{
            left: pct(thumbLeft),
            width: pct(thumbW),
            height: thumbH,
            marginTop: -thumbH / 2,
          }}
        />
        {stopLabels.map((label, index) => {
          const x = centerFor(index, stopLabels.length);
          const onThumb = x >= thumbLeft + 0.5 && x <= thumbRight - 0.5;
          return (
            <span
              key={`${label}-${index}`}
              className={s.tick}
              data-on-thumb={onThumb ? "true" : "false"}
              data-active={index === active && !onThumb ? "true" : "false"}
              style={{ left: pct(x), height: tickHeight(index, stopLabels.length) }}
            />
          );
        })}
      </div>
    </div>
  );
}
"use client";

import * as React from "react";
import { Mic, MicOff, RotateCcw, Square, X } from "lucide-react";
import { NumberRoll } from "@/components/ui/number-roll";
import { TextMorph } from "@/components/ui/text-morph";

/* Voice dictation bar from Hairline, fitted to the studio controls:
   soft rects, no border on the trigger, icons at product size. */

export type VoiceStatus = "idle" | "listening" | "transcribing" | "blocked" | "error";

export interface VoiceInputLabels {
  dictate: string;
  stop: string;
  transcribing: string;
  listening: string;
  cancel: string;
  dismiss: string;
  blockedTitle: string;
  blockedBody: string;
  missedTitle: string;
  missedBody: string;
  tryAgain: string;
}

export interface VoiceInputProps extends React.HTMLAttributes<HTMLDivElement> {
  status: VoiceStatus;
  /** Current microphone level, 0 to 1. */
  level?: number;
  /** Words recognised so far. */
  transcript?: string;
  /** When listening started (ms); shows a timer. */
  startedAt?: number;
  onStart?: () => void;
  onStop?: () => void;
  onCancel?: () => void;
  errorText?: string;
  /** Which side the mic sits on. "end" sits the mic beside Send and grows left. */
  align?: "start" | "end";
  labels?: Partial<VoiceInputLabels>;
}

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const PITCH = 3;
const RATE = 1000 / 24;
const TRACE = 24;
const BASE = 15;
const MORPH = "cubic-bezier(0.16,1,0.3,1)";
const SHEEN =
  "text-foreground [mask-image:linear-gradient(90deg,rgb(0_0_0/0.45)_35%,#000_50%,rgb(0_0_0/0.45)_65%)] [mask-size:200%_100%] animate-[ui-sheen_1.4s_linear_infinite] motion-reduce:animate-none motion-reduce:[mask-image:none] motion-reduce:text-foreground/70";
const TWO_DIGITS = { minimumIntegerDigits: 2 };
const reducedQuery = "(prefers-reduced-motion: reduce)";

const DEFAULT_LABELS: VoiceInputLabels = {
  dictate: "Dictate",
  stop: "Stop and transcribe",
  transcribing: "Transcribing",
  listening: "Listening",
  cancel: "Cancel",
  dismiss: "Dismiss",
  blockedTitle: "Microphone blocked",
  blockedBody: "Allow the microphone in your browser’s site settings, then try again.",
  missedTitle: "Didn’t catch that",
  missedBody: "Try again a bit louder, or type your prompt.",
  tryAgain: "Try again",
};

const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReducedMotion = () =>
  React.useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

const swap = (on: boolean, reduced: boolean): React.CSSProperties => ({
  opacity: on ? 1 : 0,
  transform: on ? "none" : "scale(0.6)",
  filter: on ? "none" : "blur(3px)",
  transition: reduced ? "none" : `opacity 260ms ${MORPH}, transform 380ms ${MORPH}, filter 260ms ${MORPH}`,
});

const appear = (on: boolean, reduced: boolean): React.CSSProperties => ({
  opacity: on ? 1 : 0,
  filter: on ? "none" : "blur(4px)",
  transition: reduced
    ? "none"
    : on
      ? `opacity 320ms ${MORPH} 140ms, filter 320ms ${MORPH} 140ms`
      : "opacity 140ms ease-out, filter 140ms ease-out",
});

function Trace({ level, active, reduced }: { level: number | undefined; active: boolean; reduced: boolean }) {
  const boxRef = React.useRef<HTMLSpanElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const upRef = React.useRef<SVGPathElement>(null);
  const downRef = React.useRef<SVGPathElement>(null);
  const levelRef = React.useRef(level);
  const activeRef = React.useRef(active);
  React.useEffect(() => {
    levelRef.current = level;
    activeRef.current = active;
  });
  React.useEffect(() => {
    const box = boxRef.current;
    const svg = svgRef.current;
    if (!box || !svg) return;
    let width = box.clientWidth;
    let samples: number[] = [];
    let frame = 0;
    let last = 0;
    let carry = 0;
    let smooth = 0;
    let flat = 1;
    let t = 0;
    const observer = new ResizeObserver(() => {
      width = box.clientWidth;
      svg.setAttribute("width", String(width));
    });
    observer.observe(box);
    svg.setAttribute("width", String(width));
    const draw = () => {
      const n = Math.ceil(width / PITCH) + 1;
      const shift = (carry / RATE) * PITCH;
      let up = "";
      let down = "";
      const scale = 1 - flat;
      for (let k = 0; k < samples.length && k < n; k++) {
        const a = samples[samples.length - 1 - k]! * scale;
        const x = width - 1.5 - k * PITCH - shift;
        if (x < -1) break;
        const top = Math.max(0.75, a * (BASE - 3));
        const bottom = Math.max(0.5, a * (TRACE - BASE - 3) * 0.62);
        up += `M${x.toFixed(2)} ${BASE - 1}V${(BASE - 1 - top).toFixed(2)}`;
        down += `M${x.toFixed(2)} ${BASE + 1}V${(BASE + 1 + bottom).toFixed(2)}`;
      }
      upRef.current?.setAttribute("d", up);
      downRef.current?.setAttribute("d", down);
    };
    const tick = (now: number) => {
      const dt = last ? Math.min(100, now - last) : 16;
      last = now;
      t += dt;
      const on = activeRef.current;
      flat = on ? Math.max(0, flat - dt / 260) : Math.min(1, flat + dt / 420);
      if (on) {
        const given = levelRef.current;
        const target =
          given !== undefined
            ? Math.min(1, Math.max(0, given))
            : Math.max(0, 0.18 + 0.42 * Math.sin(t / 140) * Math.sin(t / 530 + 1.3) + 0.22 * Math.sin(t / 61)) *
              (Math.sin(t / 1900) > -0.55 ? 1 : 0.15);
        smooth += (target - smooth) * Math.min(1, dt / 60);
        carry += dt;
        while (carry >= RATE) {
          carry -= RATE;
          samples.push(smooth);
          if (samples.length > 400) samples = samples.slice(-300);
        }
      }
      draw();
      if (on || flat < 1) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        samples = [];
        carry = 0;
        draw();
      }
    };
    if (reduced) {
      samples = Array.from({ length: 200 }, (_, i) => Math.max(0.08, 0.3 + 0.3 * Math.sin(i / 3) * Math.sin(i / 11)));
      const still = () => {
        flat = activeRef.current ? 0 : 1;
        draw();
      };
      still();
      const poll = window.setInterval(still, 250);
      return () => {
        observer.disconnect();
        window.clearInterval(poll);
      };
    }
    const start = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    start();
    const poll = window.setInterval(() => activeRef.current && start(), 120);
    return () => {
      observer.disconnect();
      window.clearInterval(poll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);
  return (
    <span ref={boxRef} aria-hidden="true" className="relative block h-full w-full overflow-hidden">
      <svg
        ref={svgRef}
        height={TRACE}
        className="absolute inset-y-0 left-0 my-auto block"
        style={{
          maskImage: "linear-gradient(to right, transparent, #000 45%)",
          WebkitMaskImage: "linear-gradient(to right, transparent, #000 45%)",
        }}
      >
        <rect x={0} y={BASE - 0.5} width="100%" height={1} className="fill-border" />
        <g fill="none" strokeWidth={1.5} strokeLinecap="round">
          <path ref={upRef} className="stroke-foreground" />
          <path ref={downRef} className="stroke-foreground/30" />
        </g>
      </svg>
    </span>
  );
}

export function VoiceInput({
  status,
  level,
  transcript,
  startedAt,
  onStart,
  onStop,
  onCancel,
  errorText,
  align = "start",
  labels,
  className = "",
  ...props
}: VoiceInputProps) {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const end = align === "end";
  const reduced = useReducedMotion();
  const listening = status === "listening";
  const transcribing = status === "transcribing";
  const wide = listening || transcribing;
  const alert = status === "blocked" || status === "error";
  const blocked = status === "blocked";
  const [now, setNow] = React.useState(startedAt ?? 0);
  const [lastTranscript, setLastTranscript] = React.useState(transcript);
  if (transcript && transcript !== lastTranscript) setLastTranscript(transcript);
  const [seenStartedAt, setSeenStartedAt] = React.useState(startedAt);
  if (startedAt !== seenStartedAt) {
    setSeenStartedAt(startedAt);
    setNow(startedAt ?? 0);
  }
  React.useEffect(() => {
    if (!listening || startedAt === undefined) return;
    let timer = 0;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      timer = window.setTimeout(tick, 1000 - ((t - startedAt) % 1000) + 5);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [listening, startedAt]);
  const seconds = startedAt === undefined ? 0 : Math.max(0, Math.floor((now - startedAt) / 1000));
  const icon = status === "idle" ? "mic" : listening ? "stop" : transcribing ? "spin" : "off";
  const press = status === "idle" ? onStart : listening ? onStop : undefined;
  const showTranscript = listening && Boolean(transcript);
  const buttonLabel =
    status === "idle"
      ? copy.dictate
      : listening
        ? copy.stop
        : transcribing
          ? copy.transcribing
          : blocked
            ? copy.blockedTitle
            : copy.missedTitle;

  return (
    <div className={`flex flex-col ${className}`} {...props}>
      <div
        aria-hidden={!showTranscript || undefined}
        className="grid"
        style={{
          gridTemplateRows: showTranscript ? "1fr" : "0fr",
          opacity: showTranscript ? 1 : 0,
          transition: reduced ? "none" : `grid-template-rows 380ms ${MORPH}, opacity ${showTranscript ? "300ms" : "160ms"} ${MORPH}`,
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <p aria-live="polite" className="px-1 pb-2 text-[13px] leading-relaxed text-foreground">
            {transcript ?? lastTranscript}
          </p>
        </div>
      </div>
      <div role={alert ? "alert" : undefined} className={`flex items-center ${end ? "flex-row-reverse" : ""}`}>
        <div
          className={`flex shrink-0 items-center overflow-hidden rounded-md bg-transparent ${wide ? "bg-muted/40" : ""} ${end ? "flex-row-reverse" : ""}`}
          style={{
            width: wide ? "100%" : 36,
            height: wide ? 40 : 36,
            [end ? "paddingRight" : "paddingLeft"]: wide ? 2 : 0,
            [end ? "paddingLeft" : "paddingRight"]: wide ? 6 : 0,
            transition: reduced ? "none" : `width 520ms ${MORPH}, height 520ms ${MORPH}, padding 520ms ${MORPH}`,
          }}
        >
          <button
            type="button"
            aria-label={buttonLabel}
            aria-disabled={!press || undefined}
            onClick={() => press?.()}
            className={`relative flex size-9 min-h-9 min-w-9 shrink-0 items-center justify-center rounded-md transition-[background-color,color,transform] duration-300 ${FOCUS} ${
              listening
                ? "bg-foreground text-background active:scale-95"
                : alert
                  ? "cursor-default text-muted-foreground"
                  : transcribing
                    ? "cursor-default text-muted-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            }`}
          >
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(icon === "mic", reduced)}>
              <Mic className="size-5 stroke-[1.5]" />
            </span>
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(icon === "stop", reduced)}>
              <Square className="size-3.5" fill="currentColor" />
            </span>
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(icon === "spin", reduced)}>
              <span className={`size-3.5 rounded-full border-[1.5px] border-current/30 border-t-current motion-reduce:animate-none ${transcribing ? "animate-spin" : ""}`} />
            </span>
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(icon === "off", reduced)}>
              <MicOff className="size-5 stroke-[1.5]" />
            </span>
          </button>
          <span className="relative mx-2 flex min-w-0 flex-1 items-center justify-center" style={{ height: TRACE, ...appear(wide, reduced) }}>
            <span aria-hidden="true" className="block h-full w-full" style={appear(listening, reduced)}>
              <Trace level={level} active={listening} reduced={reduced} />
            </span>
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 flex items-center text-[13px] font-normal ${end ? "right-1" : "left-1"} ${transcribing ? SHEEN : ""}`}
              style={appear(transcribing, reduced)}
            >
              <TextMorph>{transcribing ? copy.transcribing : copy.listening}</TextMorph>
            </span>
          </span>
          {startedAt !== undefined && (
            <span
              aria-hidden="true"
              className="flex shrink-0 items-baseline font-mono text-[11.5px] tabular-nums text-muted-foreground"
              style={appear(listening, reduced)}
            >
              <NumberRoll value={Math.floor(seconds / 60)} duration={500} />:
              <NumberRoll value={seconds % 60} format={TWO_DIGITS} direction="up" duration={500} />
            </span>
          )}
          {onCancel && (
            <button
              type="button"
              aria-label={copy.cancel}
              inert={!listening}
              onClick={onCancel}
              className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground ${end ? "mr-1" : "ml-1"} ${FOCUS}`}
              style={appear(listening, reduced)}
            >
              <X className="size-3.5 stroke-[1.5]" />
            </button>
          )}
        </div>
        <div
          aria-hidden={!alert || undefined}
          className={`grid min-w-0 overflow-hidden ${alert ? "flex-1" : "w-0"}`}
          style={{
            gridTemplateRows: alert ? "1fr" : "0fr",
            ...appear(alert, reduced),
            transition: reduced
              ? "none"
              : `grid-template-rows 420ms ${MORPH}, ${alert ? `opacity 320ms ${MORPH} 120ms, filter 320ms ${MORPH} 120ms` : "opacity 140ms ease-out, filter 140ms ease-out"}`,
          }}
        >
          <div
            className={`flex min-h-0 min-w-0 items-center gap-2 overflow-hidden rounded-md bg-muted/35 py-1 ${end ? "pr-1 pl-3" : "pr-1 pl-3"}`}
          >
            <span className="min-w-0 flex-1 truncate text-[12.5px] leading-5">
              <span className="block truncate font-normal text-foreground">
                <TextMorph animateWidth={false}>{blocked ? copy.blockedTitle : copy.missedTitle}</TextMorph>
              </span>
              <span className="block truncate text-muted-foreground">
                {errorText ?? (blocked ? copy.blockedBody : copy.missedBody)}
              </span>
            </span>
            {onStart && (
              <button
                type="button"
                inert={!alert}
                onClick={onStart}
                className={`flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-background/70 px-2.5 text-[13px] font-normal text-foreground transition-colors hover:bg-background ${FOCUS}`}
              >
                <RotateCcw aria-hidden="true" className="size-3.5 stroke-[1.5]" />
                {copy.tryAgain}
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                aria-label={copy.dismiss}
                inert={!alert}
                onClick={onCancel}
                className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background/70 hover:text-foreground ${FOCUS}`}
              >
                <X className="size-3.5 stroke-[1.5]" />
              </button>
            )}
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">
        {listening ? copy.listening : transcribing ? copy.transcribing : ""}
      </span>
    </div>
  );
}

"use client";

import * as React from "react";
import { RotateCw, RotateCcw } from "lucide-react";

type CropAspect = {
  label: string;
  value: number | null;
};

export const TICK = 6; // px per degree on the dial

export function ImageCropStage({
  stage,
  photoRef,
  src,
  alt,
  labels,
  crossOrigin,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyDown,
  onLoad,
  natural,
  fitW,
  fitH,
  busy,
}: {
  stage: React.RefObject<HTMLDivElement | null>;
  photoRef: (img: HTMLImageElement | null) => void;
  src: string;
  alt: string;
  labels?: {
    straighten?: string;
    rotateLeft?: string;
    rotateRight?: string;
    reset?: string;
    frame?: string;
  };
  crossOrigin?: "anonymous" | "use-credentials";
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  onLoad: (event: React.SyntheticEvent<HTMLImageElement>) => void;
  natural: { w: number; h: number; src: string } | null;
  fitW: number;
  fitH: number;
  busy: boolean;
}) {
  return (
    <div
      ref={stage}
      role="group"
      tabIndex={0}
      aria-label={`${alt}. ${labels?.frame ?? "Drag to place, scroll or pinch to zoom; arrow keys move, plus and minus zoom."}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className="relative aspect-[4/3] w-full cursor-grab touch-none overflow-clip rounded-[18px] bg-muted outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={photoRef}
        key={src}
        src={src}
        alt=""
        crossOrigin={crossOrigin}
        onLoad={onLoad}
        draggable={false}
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none origin-center will-change-transform"
        style={{ opacity: natural ? 1 : 0, transition: "opacity 300ms ease-out" }}
      />
      {/* The window: everything outside it is dimmed; thirds show while you adjust. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[4px] ring-1 ring-background/90"
        style={{
          width: fitW,
          height: fitH,
          boxShadow: "0 0 0 9999px color-mix(in oklab, var(--background) 62%, transparent)",
          transition: "width 360ms cubic-bezier(0.16,1,0.3,1), height 360ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div className="absolute inset-0 transition-opacity duration-300" style={{ opacity: busy ? 1 : 0 }}>
          {[1, 2].map((n) => (
            <React.Fragment key={n}>
              <span className="absolute inset-y-0 w-px bg-background/70" style={{ left: `${(n * 100) / 3}%` }} />
              <span className="absolute inset-x-0 h-px bg-background/70" style={{ top: `${(n * 100) / 3}%` }} />
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ImageCropChrome({
  labels,
  dialText,
  dial,
  ticks,
  aspect,
  aspects,
  setAspect,
  onDialDown,
  onDialMove,
  onDialUp,
  onDialKey,
  fine,
  turn,
  reset,
}: {
  labels?: {
    straighten?: string;
    rotateLeft?: string;
    rotateRight?: string;
    reset?: string;
    frame?: string;
  };
  dialText: React.RefObject<HTMLSpanElement | null>;
  dial: React.RefObject<HTMLDivElement | null>;
  ticks: number[];
  aspect: number;
  aspects: CropAspect[];
  setAspect: (index: number) => void;
  onDialDown: (event: React.PointerEvent<HTMLDivElement>) => void;
  onDialMove: (event: React.PointerEvent<HTMLDivElement>) => void;
  onDialUp: () => void;
  onDialKey: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  fine: () => number;
  turn: (dir: 1 | -1) => void;
  reset: () => void;
}) {
  const action =
    "grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground transition-[background-color,color,scale] duration-150 hover:bg-muted/60 hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between px-0.5 text-[12px] text-muted-foreground">
          <span>{labels?.straighten ?? "Straighten"}</span>
          <span ref={dialText} aria-hidden="true" className="tabular-nums text-foreground">
            0.0°
          </span>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={labels?.straighten ?? "Straighten"}
          aria-valuemin={-45}
          aria-valuemax={45}
          aria-valuenow={0}
          aria-valuetext="Drag or use the arrow keys"
          onPointerDown={onDialDown}
          onPointerMove={onDialMove}
          onPointerUp={onDialUp}
          onPointerCancel={onDialUp}
          onKeyDown={onDialKey}
          onKeyUp={(e) => e.currentTarget.setAttribute("aria-valuenow", String(fine()))}
          className="relative h-9 cursor-ew-resize touch-none overflow-clip rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50"
          style={{ maskImage: "linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent)" }}
        >
          <div ref={dial} className="absolute inset-y-0 left-1/2 will-change-transform">
            {ticks.map((d) => (
              <span
                key={d}
                className={`absolute bottom-2 w-px ${d === 0 ? "h-4 bg-foreground/70" : d % 5 === 0 ? "h-3 bg-muted-foreground/70" : "h-2 bg-muted-foreground/40"}`}
                style={{ left: d * TICK }}
              />
            ))}
          </div>
          <span aria-hidden="true" className="absolute bottom-1.5 left-1/2 h-5 w-[2px] -translate-x-1/2 rounded-full bg-primary" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label="Aspect ratio"
          className="inline-flex h-8 items-center gap-0.5 rounded-md bg-muted/40 p-0.5"
        >
          {aspects.map((a, i) => (
            <button
              key={a.label}
              type="button"
              role="radio"
              aria-checked={aspect === i}
              onClick={() => setAspect(i)}
              className={`h-7 cursor-pointer rounded-md px-2.5 text-[12px] font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${aspect === i ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-0.5">
          <button type="button" className={action} aria-label={labels?.rotateLeft ?? "Turn left"} onClick={() => turn(-1)}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={action}
            aria-label={labels?.rotateRight ?? "Turn right"}
            onClick={() => turn(1)}
          >
            <RotateCw className="size-3.5" aria-hidden="true" />
          </button>
          <button type="button" className={`${action} w-auto px-2.5 text-[12px] font-medium`} onClick={reset}>
            {labels?.reset ?? "Reset"}
          </button>
        </div>
      </div>
    </>
  );
}

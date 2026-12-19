"use client";

import type * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { EASE_OUT } from "@/components/effects/ui-interaction-motion";

export function VideoPlayerOverlays({
  playing,
  currentTime,
  ended,
  railActive,
  centerCue,
  reduced,
  activeCaption,
  hudVisible,
  buffering,
  bufferCanvasRef,
  bottomLineRef,
}: {
  playing: boolean;
  currentTime: number;
  ended: boolean;
  railActive: boolean;
  centerCue: { kind: "play" | "pause" | "back" | "fwd"; key: number } | null;
  reduced: boolean;
  activeCaption: string | null;
  hudVisible: boolean;
  buffering: boolean;
  bufferCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  bottomLineRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <>
      <canvas
        ref={bufferCanvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-300 ${
          buffering ? "opacity-100" : "opacity-0"
        }`}
      />

      {!playing && (currentTime < 0.05 || ended) && (
        <div
          className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/15 transition-opacity duration-200 ${
            railActive ? "opacity-0" : "opacity-100"
          }`}
        >
          <span
            aria-hidden="true"
            className="flex size-13 items-center justify-center rounded-full border border-white/20 bg-zinc-950/75 text-white shadow-[0_8px_28px_rgb(0_0_0/0.45),inset_0_0.5px_0_rgb(255_255_255/0.25)] backdrop-blur-md transition-transform duration-200 group-hover:scale-105"
          >
            {ended ? (
              <RotateCcw className="size-5" strokeWidth={2} />
            ) : (
              <Play className="ml-0.5 size-5 fill-current" strokeWidth={1.8} />
            )}
          </span>
        </div>
      )}

      {centerCue && !reduced && (
        <div
          key={centerCue.key}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <span className="flex h-11 min-w-11 items-center justify-center rounded-full border border-white/15 bg-zinc-950/70 px-3 text-[12px] font-medium tracking-tight text-white/95 backdrop-blur-md">
            {centerCue.kind === "play" ? (
              <Play className="ml-0.5 size-4 fill-current" />
            ) : centerCue.kind === "pause" ? (
              <Pause className="size-4 fill-current" />
            ) : centerCue.kind === "back" ? (
              "-10s"
            ) : (
              "+10s"
            )}
          </span>
        </div>
      )}

      {activeCaption && (
        <div
          className="pointer-events-none absolute inset-x-4 z-20 flex justify-center"
          style={{
            bottom: hudVisible ? "68px" : "24px",
            opacity: railActive ? 0 : 1,
            transition: reduced ? "none" : `bottom 220ms ${EASE_OUT}, opacity 180ms ${EASE_OUT}`,
          }}
        >
          <p className="max-w-[82%] rounded-[9px] border border-white/12 bg-zinc-950/82 px-3 py-1.5 text-center text-[13px] leading-snug text-white/95 backdrop-blur-md">
            {activeCaption}
          </p>
        </div>
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/12 transition-opacity duration-300 ${
          hudVisible ? "opacity-0" : "opacity-100"
        }`}
      >
        <div ref={bottomLineRef} className="h-full bg-white/85" style={{ width: "0%" }} />
      </div>
    </>
  );
}

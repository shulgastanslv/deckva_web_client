"use client";

import type * as React from "react";
import {
  Captions,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  EASE_OUT,
  INTERACTION_FOCUS,
  INTERACTION_PRESS,
  interactionIcon,
} from "@/components/effects/ui-interaction-motion";
import { clamp01, formatClock, SPEEDS } from "./helpers";
import { THUMB_W } from "./filmstrip";
import type { VideoChapter } from "./types";

export function VideoPlayerHud({
  hudVisible,
  reduced,
  railActive,
  duration,
  currentTime,
  activeChapter,
  loupeChapter,
  scrubTime,
  bookmarkPct,
  sortedChapters,
  playing,
  ended,
  muted,
  volume,
  ready,
  returnBookmark,
  speedIdx,
  hasCaptions,
  captionsOn,
  pipSupported,
  fullscreen,
  railHitRef,
  loupeWrapRef,
  loupeCanvasRef,
  railBoxRef,
  filmstripCanvasRef,
  playedBarRef,
  needleRef,
  controlsHoverRef,
  bumpHud,
  handleRailPointerMove,
  handleRailPointerDown,
  handleRailPointerUp,
  handleRailPointerLeave,
  togglePlay,
  setMuted,
  setVolume,
  jumpBackToBookmark,
  cycleSpeed,
  setCaptionsOn,
  togglePiP,
  toggleFullscreen,
}: {
  hudVisible: boolean;
  reduced: boolean;
  railActive: boolean;
  duration: number;
  currentTime: number;
  activeChapter: VideoChapter | null;
  loupeChapter: VideoChapter | null;
  scrubTime: number | null;
  bookmarkPct: number | null;
  sortedChapters: VideoChapter[];
  playing: boolean;
  ended: boolean;
  muted: boolean;
  volume: number;
  ready: boolean;
  returnBookmark: number | null;
  speedIdx: number;
  hasCaptions: boolean;
  captionsOn: boolean;
  pipSupported: boolean;
  fullscreen: boolean;
  railHitRef: React.RefObject<HTMLDivElement | null>;
  loupeWrapRef: React.RefObject<HTMLDivElement | null>;
  loupeCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  railBoxRef: React.RefObject<HTMLDivElement | null>;
  filmstripCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  playedBarRef: React.RefObject<HTMLDivElement | null>;
  needleRef: React.RefObject<HTMLDivElement | null>;
  controlsHoverRef: React.MutableRefObject<boolean>;
  bumpHud: (keepOpen?: boolean) => void;
  handleRailPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleRailPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleRailPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleRailPointerLeave: () => void;
  togglePlay: (showCue?: boolean) => void;
  setMuted: React.Dispatch<React.SetStateAction<boolean>>;
  setVolume: React.Dispatch<React.SetStateAction<number>>;
  jumpBackToBookmark: () => void;
  cycleSpeed: () => void;
  setCaptionsOn: React.Dispatch<React.SetStateAction<boolean>>;
  togglePiP: () => void;
  toggleFullscreen: () => void;
}) {
  return (
    <div
      data-vp-controls="true"
      onPointerEnter={() => {
        controlsHoverRef.current = true;
        bumpHud(true);
      }}
      onPointerLeave={() => {
        controlsHoverRef.current = false;
        bumpHud();
      }}
      className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/82 via-black/48 to-transparent px-3.5 pb-3 pt-10 ${
        hudVisible ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-1.5"
      }`}
      style={{ transition: reduced ? "none" : `opacity 220ms ${EASE_OUT}, transform 240ms ${EASE_OUT}` }}
    >
      <div
        ref={railHitRef}
        role="slider"
        tabIndex={0}
        aria-label="Seek timeline"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(currentTime)}
        aria-valuetext={`${formatClock(currentTime)} of ${formatClock(duration)}${activeChapter ? `, ${activeChapter.title}` : ""}`}
        data-filmstrip-open={railActive ? "true" : "false"}
        onPointerMove={handleRailPointerMove}
        onPointerDown={handleRailPointerDown}
        onPointerUp={handleRailPointerUp}
        onPointerCancel={handleRailPointerUp}
        onPointerLeave={handleRailPointerLeave}
        className="relative mb-2.5 flex cursor-pointer items-end pt-4 pb-1 touch-none"
      >
        <div
          ref={loupeWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[48px] z-30 overflow-hidden rounded-[10px] border border-white/18 bg-zinc-950 shadow-[0_10px_28px_rgb(0_0_0/0.6)]"
          style={{ width: `${THUMB_W}px`, left: `${THUMB_W * 0.5 + 4}px`, opacity: 0 }}
        >
          <canvas ref={loupeCanvasRef} className="block h-[94px] w-full bg-zinc-900" />
          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-zinc-950/95 px-2.5 py-1.5">
            <span className="min-w-0 truncate text-[11px] font-medium text-white/85">
              {loupeChapter?.title ?? "Preview"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-white/65">
              {formatClock(scrubTime ?? currentTime)}
            </span>
          </div>
        </div>

        <div
          ref={railBoxRef}
          className="relative w-full overflow-hidden border border-transparent bg-white/22"
          style={{ height: "3px", borderRadius: "999px" }}
        >
          <canvas
            ref={filmstripCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-[38px] w-full"
            style={{ opacity: 0 }}
          />
          <div ref={playedBarRef} className="pointer-events-none absolute inset-y-0 left-0 bg-white" style={{ width: "0%" }} />
          {duration > 0 &&
            sortedChapters.slice(1).map((ch) => (
              <span
                key={ch.time}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-zinc-950"
                style={{ left: `${clamp01(ch.time / duration) * 100}%` }}
              />
            ))}
          {bookmarkPct !== null && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-amber-300 shadow-[0_0_6px_rgb(252_211_77/0.7)]"
              style={{ left: `${bookmarkPct}%` }}
            />
          )}
          <div
            ref={needleRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgb(255_255_255/0.8)]"
            style={{ opacity: 0, left: "0%" }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            aria-label={playing ? "Pause" : ended ? "Replay" : "Play"}
            onClick={() => togglePlay(false)}
            className={`relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] text-white/95 hover:bg-white/12 ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
          >
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={interactionIcon(!playing, reduced)}>
              {ended ? <RotateCcw className="size-[15px]" strokeWidth={2} /> : <Play className="ml-0.5 size-[15px] fill-current" strokeWidth={1.8} />}
            </span>
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={interactionIcon(playing, reduced)}>
              <Pause className="size-[15px] fill-current" strokeWidth={1.8} />
            </span>
          </button>

          <div className="group/vol flex items-center">
            <button
              type="button"
              aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
              onClick={() => {
                if (muted || volume === 0) {
                  setMuted(false);
                  if (volume === 0) setVolume(0.75);
                } else {
                  setMuted(true);
                }
              }}
              className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] text-white/85 hover:bg-white/12 hover:text-white ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
            >
              {muted || volume === 0 ? <VolumeX className="size-[15px]" strokeWidth={1.9} /> : <Volume2 className="size-[15px]" strokeWidth={1.9} />}
            </button>
            <div className="w-0 overflow-hidden opacity-0 transition-[width,opacity,margin] duration-200 group-hover/vol:ml-1 group-hover/vol:w-14 group-hover/vol:opacity-100 group-focus-within/vol:ml-1 group-focus-within/vol:w-14 group-focus-within/vol:opacity-100">
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setVolume(next);
                  setMuted(next === 0);
                }}
                className="h-1 w-14 cursor-pointer accent-white"
              />
            </div>
          </div>

          <span className="shrink-0 pl-1 font-mono text-[12px] tabular-nums text-white/85">
            {formatClock(currentTime)}
            <span className="mx-1 text-white/40">/</span>
            <span className="text-white/55">{ready ? formatClock(duration) : "0:00"}</span>
          </span>

          {activeChapter && (
            <span className="hidden min-w-0 truncate border-l border-white/15 pl-2.5 text-[12px] text-white/70 sm:inline">
              {activeChapter.title}
            </span>
          )}

          {returnBookmark !== null && (
            <button
              type="button"
              aria-label={`Return to ${formatClock(returnBookmark)}`}
              onClick={jumpBackToBookmark}
              className={`ml-1 inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-amber-300/35 bg-amber-300/12 px-2 text-[11px] font-medium tabular-nums text-amber-200 hover:bg-amber-300/20 ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
            >
              <Undo2 className="size-3" strokeWidth={2.2} aria-hidden="true" />
              {formatClock(returnBookmark)}
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={`Playback speed ${SPEEDS[speedIdx]}x`}
            onClick={cycleSpeed}
            className={`inline-flex h-7 min-w-[38px] cursor-pointer items-center justify-center rounded-[8px] px-1.5 font-mono text-[11.5px] font-medium tabular-nums text-white/80 hover:bg-white/12 hover:text-white ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
          >
            {SPEEDS[speedIdx]}×
          </button>

          {hasCaptions && (
            <button
              type="button"
              aria-label={captionsOn ? "Hide captions" : "Show captions"}
              aria-pressed={captionsOn}
              onClick={() => setCaptionsOn((c) => !c)}
              className={`flex size-8 cursor-pointer items-center justify-center rounded-[9px] hover:bg-white/12 ${
                captionsOn ? "bg-white/14 text-white" : "text-white/75 hover:text-white"
              } ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
            >
              <Captions className="size-[15px]" strokeWidth={1.9} />
            </button>
          )}

          {pipSupported && (
            <button
              type="button"
              aria-label="Picture in picture"
              onClick={togglePiP}
              className={`hidden size-8 cursor-pointer items-center justify-center rounded-[9px] text-white/75 hover:bg-white/12 hover:text-white sm:flex ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
            >
              <PictureInPicture2 className="size-[15px]" strokeWidth={1.9} />
            </button>
          )}

          <button
            type="button"
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            onClick={toggleFullscreen}
            className={`flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-white/80 hover:bg-white/12 hover:text-white ${INTERACTION_PRESS} ${INTERACTION_FOCUS}`}
          >
            {fullscreen ? <Minimize className="size-[15px]" strokeWidth={1.9} /> : <Maximize className="size-[15px]" strokeWidth={1.9} />}
          </button>
        </div>
      </div>
    </div>
  );
}

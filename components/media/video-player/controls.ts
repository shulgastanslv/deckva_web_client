import type * as React from "react";
import { playSound } from "@/components/effects/ui-sounds";
import { clamp, clamp01, formatClock, SPEEDS } from "./helpers";
import { THUMB_W } from "./filmstrip";

export type PlayerControlsInput = {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  railHitRef: React.RefObject<HTMLDivElement | null>;
  loupeWrapRef: React.RefObject<HTMLDivElement | null>;
  needleRef: React.RefObject<HTMLDivElement | null>;
  framesPaintLoupe: (ratio: number) => void;
  durationRef: React.MutableRefObject<number>;
  currentTimeRef: React.MutableRefObject<number>;
  hoverRatioRef: React.MutableRefObject<number>;
  scrubbingRef: React.MutableRefObject<boolean>;
  railHoverRef: React.MutableRefObject<boolean>;
  prevSeekStartRef: React.MutableRefObject<number | null>;
  tapHistoryRef: React.MutableRefObject<{ time: number; side: "left" | "right" } | null>;
  ended: boolean;
  sound: boolean;
  hasCaptions: boolean;
  returnBookmark: number | null;
  rootRef: React.RefObject<HTMLDivElement | null>;
  setCurrentTime: React.Dispatch<React.SetStateAction<number>>;
  setEnded: React.Dispatch<React.SetStateAction<boolean>>;
  setReturnBookmark: React.Dispatch<React.SetStateAction<number | null>>;
  setScrubTime: React.Dispatch<React.SetStateAction<number | null>>;
  setRailActive: React.Dispatch<React.SetStateAction<boolean>>;
  setMuted: React.Dispatch<React.SetStateAction<boolean>>;
  setVolume: React.Dispatch<React.SetStateAction<number>>;
  setCaptionsOn: React.Dispatch<React.SetStateAction<boolean>>;
  setSpeedIdx: React.Dispatch<React.SetStateAction<number>>;
  setLiveStatus: React.Dispatch<React.SetStateAction<string>>;
  bumpHud: (keepOpen?: boolean) => void;
  flashCenterCue: (kind: "play" | "pause" | "back" | "fwd") => void;
  syncProgressDom: (t: number, dur: number) => void;
};

export function createPlayerControls(api: PlayerControlsInput) {
  const togglePlay = (showCue = false) => {
    const v = api.videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      if (v.ended) v.currentTime = 0;
      void v.play().catch(() => {});
      if (showCue) api.flashCenterCue("play");
    } else {
      v.pause();
      if (showCue) api.flashCenterCue("pause");
    }
    api.bumpHud();
  };

  const seekTo = (targetTime: number, recordBookmark = true) => {
    const v = api.videoRef.current;
    const dur = v?.duration || api.durationRef.current;
    if (!v || !Number.isFinite(dur) || dur <= 0) return;
    const clamped = clamp(targetTime, 0, dur);
    if (recordBookmark && Math.abs(clamped - v.currentTime) >= 2.5) {
      api.setReturnBookmark(v.currentTime);
    }
    v.currentTime = clamped;
    api.setCurrentTime(clamped);
    api.syncProgressDom(clamped, dur);
    if (api.ended && clamped < dur - 0.1) api.setEnded(false);
  };

  const jumpBackToBookmark = () => {
    if (api.returnBookmark === null) return;
    const target = api.returnBookmark;
    api.setReturnBookmark(null);
    seekTo(target, false);
    if (api.sound) playSound("pop", 0.32);
    api.setLiveStatus(`Returned to ${formatClock(target)}`);
  };

  const cycleSpeed = () => {
    api.setSpeedIdx((i) => {
      const next = (i + 1) % SPEEDS.length;
      if (api.sound) playSound("tick", 0.3);
      api.setLiveStatus(`Playback speed ${SPEEDS[next]}x`);
      return next;
    });
  };

  const toggleFullscreen = () => {
    const el = api.rootRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      void document.exitFullscreen?.().catch(() => {});
    } else {
      void el.requestFullscreen?.().catch(() => {});
    }
  };

  const togglePiP = () => {
    const v = api.videoRef.current;
    if (!v || !document.pictureInPictureEnabled) return;
    if (document.pictureInPictureElement === v) {
      void document.exitPictureInPicture?.().catch(() => {});
    } else {
      void v.requestPictureInPicture?.().catch(() => {});
    }
  };

  const updateHoverFromClientX = (clientX: number) => {
    const el = api.railHitRef.current;
    const dur = api.durationRef.current || api.videoRef.current?.duration || 0;
    if (!el || dur <= 0) return 0;
    const rect = el.getBoundingClientRect();
    const ratio = clamp01((clientX - rect.left) / Math.max(1, rect.width));
    api.hoverRatioRef.current = ratio;
    const t = ratio * dur;
    api.setScrubTime(t);
    if (api.needleRef.current) {
      api.needleRef.current.style.left = `${(ratio * 100).toFixed(3)}%`;
      api.needleRef.current.style.opacity = "1";
    }
    if (api.loupeWrapRef.current) {
      const half = THUMB_W * 0.5 + 4;
      const clampedX = clamp(ratio * rect.width, half, Math.max(half, rect.width - half));
      api.loupeWrapRef.current.style.left = `${clampedX.toFixed(1)}px`;
    }
    api.framesPaintLoupe(ratio);
    return t;
  };

  const handleRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    api.railHoverRef.current = true;
    api.setRailActive(true);
    const t = updateHoverFromClientX(e.clientX);
    if (api.scrubbingRef.current) seekTo(t, false);
  };

  const handleRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    api.scrubbingRef.current = true;
    api.prevSeekStartRef.current = api.videoRef.current?.currentTime ?? api.currentTimeRef.current;
    api.setRailActive(true);
    const t = updateHoverFromClientX(e.clientX);
    seekTo(t, false);
    if (api.sound) playSound("tick", 0.28);
  };

  const handleRailPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!api.scrubbingRef.current) return;
    api.scrubbingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* Safari: Invalid pointer id race */
    }
    const startT = api.prevSeekStartRef.current;
    const endT = api.videoRef.current?.currentTime ?? api.currentTimeRef.current;
    if (startT !== null && Math.abs(endT - startT) >= 2.5) {
      api.setReturnBookmark(startT);
    }
    api.prevSeekStartRef.current = null;
    if (!api.railHoverRef.current) {
      api.setRailActive(false);
      api.setScrubTime(null);
      if (api.needleRef.current) api.needleRef.current.style.opacity = "0";
    }
    api.bumpHud();
  };

  const handleRailPointerLeave = () => {
    api.railHoverRef.current = false;
    if (!api.scrubbingRef.current) {
      api.setRailActive(false);
      api.setScrubTime(null);
      if (api.needleRef.current) api.needleRef.current.style.opacity = "0";
    }
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-vp-controls]")) return;
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const side: "left" | "right" | null = relX < 0.28 ? "left" : relX > 0.72 ? "right" : null;

    if (side && api.tapHistoryRef.current && api.tapHistoryRef.current.side === side && now - api.tapHistoryRef.current.time < 320) {
      api.tapHistoryRef.current = null;
      const delta = side === "left" ? -10 : 10;
      seekTo(api.currentTimeRef.current + delta, true);
      api.flashCenterCue(side === "left" ? "back" : "fwd");
      if (api.sound) playSound("tick", 0.3);
      return;
    }
    if (side) api.tapHistoryRef.current = { time: now, side };
    togglePlay(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const key = e.key.toLowerCase();

    if (key === " " || key === "k") {
      e.preventDefault();
      togglePlay(true);
    } else if (key === "j") {
      e.preventDefault();
      seekTo(api.currentTimeRef.current - 10, true);
      api.flashCenterCue("back");
    } else if (key === "l") {
      e.preventDefault();
      seekTo(api.currentTimeRef.current + 10, true);
      api.flashCenterCue("fwd");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekTo(api.currentTimeRef.current - 5, true);
      api.flashCenterCue("back");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekTo(api.currentTimeRef.current + 5, true);
      api.flashCenterCue("fwd");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      api.setMuted(false);
      api.setVolume((v) => clamp01(v + 0.1));
      api.bumpHud();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      api.setVolume((v) => {
        const next = clamp01(v - 0.1);
        if (next === 0) api.setMuted(true);
        return next;
      });
      api.bumpHud();
    } else if (key === "m") {
      e.preventDefault();
      api.setMuted((m) => !m);
      api.bumpHud();
    } else if (key === "c" && api.hasCaptions) {
      e.preventDefault();
      api.setCaptionsOn((c) => !c);
      api.bumpHud();
    } else if (key === "f") {
      e.preventDefault();
      toggleFullscreen();
    } else if (key === "b" && api.returnBookmark !== null) {
      e.preventDefault();
      jumpBackToBookmark();
    } else if (e.key >= "0" && e.key <= "9" && api.durationRef.current > 0) {
      e.preventDefault();
      seekTo((Number(e.key) / 10) * api.durationRef.current, true);
      api.bumpHud();
    } else if (e.key === "Home") {
      e.preventDefault();
      seekTo(0, true);
      api.bumpHud();
    } else if (e.key === "End" && api.durationRef.current > 0) {
      e.preventDefault();
      seekTo(api.durationRef.current, true);
      api.bumpHud();
    } else if (e.key === ">") {
      e.preventDefault();
      api.setSpeedIdx((i) => Math.min(SPEEDS.length - 1, i + 1));
      api.bumpHud();
    } else if (e.key === "<") {
      e.preventDefault();
      api.setSpeedIdx((i) => Math.max(0, i - 1));
      api.bumpHud();
    }
  };

  return {
    togglePlay,
    seekTo,
    jumpBackToBookmark,
    cycleSpeed,
    toggleFullscreen,
    togglePiP,
    handleRailPointerMove,
    handleRailPointerDown,
    handleRailPointerUp,
    handleRailPointerLeave,
    handleStageClick,
    handleKeyDown,
  };
}

export type PlayerControls = ReturnType<typeof createPlayerControls>;


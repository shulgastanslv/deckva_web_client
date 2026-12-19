"use client";

import * as React from "react";
import {
  createSpring,
  INTERACTION_FOCUS,
  useInteractionActivity,
  useInteractionReducedMotion,
  type Spring,
} from "@/components/effects/ui-interaction-motion";
import { cn } from "@/lib/utils";
import {
  clamp01,
  getPipEnabled,
  SPEEDS,
  subscribeNoop,
} from "./video-player/helpers";
import { type FrameSource } from "./video-player/filmstrip";
import { usePlayerControls } from "./video-player/use-player-controls";
import { paintFilmstripCanvas, paintLoupeCanvas } from "./video-player/paint";
import { startFilmstripExtraction } from "./video-player/extract-filmstrip";
import { startBufferVeil } from "./video-player/veil";
import { parseVtt } from "./video-player/vtt";
import type { VideoCaption, VideoChapter, VideoPlayerProps } from "./video-player/types";
import { VideoPlayerHud } from "./video-player/hud";
import { VideoPlayerOverlays } from "./video-player/overlays";

export type { VideoCaption, VideoChapter, VideoPlayerProps };

export function VideoPlayer({
  src,
  poster,
  chapters = [],
  captions,
  captionSrc,
  thumbnails,
  filmstripFrames = 10,
  aspectRatio = "16 / 10",
  muted: initialMuted = false,
  autoPlay = false,
  loop = false,
  defaultCaptions = false,
  label = "Video player",
  sound = false,
  onPlayChange,
  onTimeChange,
  className = "",
  ...props
}: VideoPlayerProps) {
  const reduced = useInteractionReducedMotion();
  const { ref: rootRef, active: onScreen } = useInteractionActivity<HTMLDivElement>();

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const bufferCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const railHitRef = React.useRef<HTMLDivElement>(null);
  const railBoxRef = React.useRef<HTMLDivElement>(null);
  const filmstripCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const playedBarRef = React.useRef<HTMLDivElement>(null);
  const bottomLineRef = React.useRef<HTMLDivElement>(null);
  const needleRef = React.useRef<HTMLDivElement>(null);
  const loupeWrapRef = React.useRef<HTMLDivElement>(null);
  const loupeCanvasRef = React.useRef<HTMLCanvasElement>(null);

  const [playing, setPlaying] = React.useState(false);
  const [ended, setEnded] = React.useState(false);
  const [buffering, setBuffering] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [duration, setDuration] = React.useState(0);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [muted, setMuted] = React.useState(initialMuted || autoPlay);
  const [volume, setVolume] = React.useState(initialMuted || autoPlay ? 0 : 0.85);
  const [speedIdx, setSpeedIdx] = React.useState(1);
  const [captionsOn, setCaptionsOn] = React.useState(defaultCaptions);
  const [vttCaptions, setVttCaptions] = React.useState<VideoCaption[]>([]);
  const [fullscreen, setFullscreen] = React.useState(false);
  const pipSupported = React.useSyncExternalStore(subscribeNoop, getPipEnabled, () => false);
  const [hudHidden, setHudHidden] = React.useState(false);
  const hudVisible = !playing || !hudHidden;
  const [railActive, setRailActive] = React.useState(false);
  const [scrubTime, setScrubTime] = React.useState<number | null>(null);
  const [returnBookmark, setReturnBookmark] = React.useState<number | null>(null);
  const [centerCue, setCenterCue] = React.useState<{ kind: "play" | "pause" | "back" | "fwd"; key: number } | null>(null);
  const [liveStatus, setLiveStatus] = React.useState("");

  const framesRef = React.useRef<FrameSource[]>([]);
  const scrubbingRef = React.useRef(false);
  const railHoverRef = React.useRef(false);
  const controlsHoverRef = React.useRef(false);
  const hudTimerRef = React.useRef(0);
  const cueTimerRef = React.useRef(0);
  const tapHistoryRef = React.useRef<{ time: number; side: "left" | "right" } | null>(null);
  const hoverRatioRef = React.useRef(0);
  const openSpringRef = React.useRef<Spring | null>(null);
  const durationRef = React.useRef(0);
  const currentTimeRef = React.useRef(0);
  const prevSeekStartRef = React.useRef<number | null>(null);

  const sortedChapters = React.useMemo(() => [...chapters].sort((a, b) => a.time - b.time), [chapters]);
  const allCaptions = React.useMemo(() => (captions?.length ? captions : vttCaptions), [captions, vttCaptions]);
  const hasCaptions = allCaptions.length > 0;

  React.useEffect(() => {
    if (!captionSrc || captions?.length) return;
    let alive = true;
    fetch(captionSrc)
      .then((r) => (r.ok ? r.text() : ""))
      .then((txt) => {
        if (alive && txt) setVttCaptions(parseVtt(txt));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [captionSrc, captions]);

  React.useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 1 && Number.isFinite(v.duration) && v.duration > 0) {
      v.dispatchEvent(new Event("durationchange"));
    }
  }, [src]);

  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = SPEEDS[speedIdx];
  }, [speedIdx]);

  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    v.volume = clamp01(volume);
  }, [muted, volume]);

  const chapterAt = React.useCallback(
    (t: number): VideoChapter | null => {
      if (sortedChapters.length === 0) return null;
      let active: VideoChapter | null = null;
      for (const ch of sortedChapters) {
        if (t >= ch.time - 0.15) active = ch;
        else break;
      }
      return active ?? sortedChapters[0];
    },
    [sortedChapters],
  );

  const paintFilmstrip = React.useCallback(() => {
    const canvas = filmstripCanvasRef.current;
    if (!canvas) return;
    paintFilmstripCanvas(
      canvas,
      framesRef.current,
      durationRef.current,
      currentTimeRef.current,
      sortedChapters,
    );
  }, [sortedChapters]);

  const paintLoupe = React.useCallback((ratio: number) => {
    const canvas = loupeCanvasRef.current;
    if (!canvas) return;
    paintLoupeCanvas(canvas, framesRef.current, ratio, videoRef.current);
  }, []);

  React.useEffect(() => {
    return startFilmstripExtraction({
      src,
      thumbnails,
      filmstripFrames,
      framesRef,
      paintFilmstrip,
    });
  }, [src, thumbnails, filmstripFrames, paintFilmstrip]);

  React.useEffect(() => {
    const el = railHitRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => paintFilmstrip());
    ro.observe(el);
    return () => ro.disconnect();
  }, [paintFilmstrip]);

  React.useEffect(() => {
    const applyOpen = (v: number) => {
      const open = clamp01(v);
      const box = railBoxRef.current;
      const strip = filmstripCanvasRef.current;
      const bar = playedBarRef.current;
      const loupe = loupeWrapRef.current;
      if (box) {
        const h = 3 + open * 35;
        box.style.height = `${h.toFixed(2)}px`;
        box.style.borderRadius = `${(999 * (1 - Math.min(1, open * 4)) + 8 * Math.min(1, open * 4)).toFixed(1)}px`;
        box.style.borderColor = `rgba(255, 255, 255, ${(open * 0.18).toFixed(3)})`;
      }
      if (strip) strip.style.opacity = open.toFixed(3);
      if (bar) bar.style.opacity = clamp01(1 - open * 2.2).toFixed(3);
      if (loupe) {
        loupe.style.opacity = open.toFixed(3);
        loupe.style.transform = `translate3d(-50%, ${((1 - open) * 6).toFixed(2)}px, 0) scale(${(0.95 + open * 0.05).toFixed(3)})`;
      }
    };

    const spring = createSpring(0, { stiffness: 270, damping: 24 }, () => applyOpen(spring.get()), 0.002);
    openSpringRef.current = spring;
    applyOpen(0);
    return () => {
      spring.stop();
      openSpringRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    const sp = openSpringRef.current;
    if (!sp) return;
    if (railActive) paintFilmstrip();
    if (reduced) sp.jump(railActive ? 1 : 0);
    else sp.set(railActive ? 1 : 0);
  }, [railActive, reduced, paintFilmstrip]);

  React.useEffect(() => {
    const canvas = bufferCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !onScreen || reduced || !buffering) {
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    return startBufferVeil(canvas);
  }, [buffering, onScreen, reduced]);

  const syncProgressDom = React.useCallback(
    (t: number, dur: number) => {
      currentTimeRef.current = t;
      durationRef.current = dur;
      const pct = dur > 0 ? clamp01(t / dur) * 100 : 0;
      if (playedBarRef.current) playedBarRef.current.style.width = `${pct.toFixed(3)}%`;
      if (bottomLineRef.current) bottomLineRef.current.style.width = `${pct.toFixed(3)}%`;
      if (railHoverRef.current || scrubbingRef.current) paintFilmstrip();
    },
    [paintFilmstrip],
  );

  React.useEffect(() => {
    if (!playing || !onScreen) return;
    let raf = 0;
    const step = () => {
      const v = videoRef.current;
      if (v) syncProgressDom(v.currentTime, v.duration || durationRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, onScreen, syncProgressDom]);

  const bumpHud = React.useCallback(
    (keepOpen = false) => {
      setHudHidden(false);
      window.clearTimeout(hudTimerRef.current);
      if (keepOpen || !playing || controlsHoverRef.current || scrubbingRef.current) return;
      hudTimerRef.current = window.setTimeout(() => {
        if (!controlsHoverRef.current && !scrubbingRef.current) setHudHidden(true);
      }, 2400);
    },
    [playing, setHudHidden],
  );

  React.useEffect(() => {
    window.clearTimeout(hudTimerRef.current);
    if (!playing) return;
    hudTimerRef.current = window.setTimeout(() => {
      if (!controlsHoverRef.current && !scrubbingRef.current) setHudHidden(true);
    }, 2400);
    return () => window.clearTimeout(hudTimerRef.current);
  }, [playing]);

  React.useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, [rootRef]);

  const flashCenterCue = React.useCallback((kind: "play" | "pause" | "back" | "fwd") => {
    setCenterCue({ kind, key: Date.now() });
    window.clearTimeout(cueTimerRef.current);
    cueTimerRef.current = window.setTimeout(() => setCenterCue(null), 540);
  }, []);

  React.useEffect(() => () => window.clearTimeout(cueTimerRef.current), []);

  const {
    togglePlay,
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
  } = usePlayerControls({
    videoRef,
    railHitRef,
    loupeWrapRef,
    needleRef,
    framesPaintLoupe: paintLoupe,
    durationRef,
    currentTimeRef,
    hoverRatioRef,
    scrubbingRef,
    railHoverRef,
    prevSeekStartRef,
    tapHistoryRef,
    ended,
    sound,
    hasCaptions,
    returnBookmark,
    rootRef,
    setCurrentTime,
    setEnded,
    setReturnBookmark,
    setScrubTime,
    setRailActive,
    setMuted,
    setVolume,
    setCaptionsOn,
    setSpeedIdx,
    setLiveStatus,
    bumpHud,
    flashCenterCue,
    syncProgressDom,
  });

  const activeChapter = chapterAt(currentTime);
  const loupeChapter = scrubTime !== null ? chapterAt(scrubTime) : activeChapter;
  const activeCaption = React.useMemo(() => {
    if (!captionsOn || !hasCaptions) return null;
    return allCaptions.find((c) => currentTime >= c.start && currentTime <= c.end)?.text ?? null;
  }, [captionsOn, hasCaptions, allCaptions, currentTime]);
  const bookmarkPct = returnBookmark !== null && duration > 0 ? clamp01(returnBookmark / duration) * 100 : null;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerMove={() => bumpHud()}
      onPointerLeave={() => {
        if (playing && !scrubbingRef.current) setHudHidden(true);
      }}
      onClick={handleStageClick}
      className={cn(
        "group relative w-full overflow-hidden rounded-[16px] border border-border bg-zinc-950 text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.12)] select-none",
        INTERACTION_FOCUS,
        className,
      )}
      style={{ aspectRatio }}
      {...props}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted={muted}
        autoPlay={autoPlay}
        loop={loop}
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          const dur = Number.isFinite(v.duration) ? v.duration : 0;
          setDuration(dur);
          durationRef.current = dur;
          setReady(true);
          syncProgressDom(v.currentTime, dur);
          paintFilmstrip();
        }}
        onDurationChange={(e) => {
          const v = e.currentTarget;
          const dur = Number.isFinite(v.duration) ? v.duration : 0;
          if (dur > 0) {
            setDuration(dur);
            durationRef.current = dur;
            setReady(true);
            syncProgressDom(v.currentTime, dur);
            paintFilmstrip();
          }
        }}
        onCanPlay={() => {
          setReady(true);
          setBuffering(false);
        }}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => {
          setBuffering(false);
          setPlaying(true);
          setEnded(false);
          onPlayChange?.(true);
        }}
        onPause={() => {
          setPlaying(false);
          onPlayChange?.(false);
        }}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
          onPlayChange?.(false);
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setCurrentTime(v.currentTime);
          syncProgressDom(v.currentTime, v.duration || durationRef.current);
          onTimeChange?.(v.currentTime, v.duration || durationRef.current);
        }}
        className="h-full w-full cursor-pointer object-cover"
      >
        {captionSrc ? <track kind="captions" src={captionSrc} label="Captions" /> : null}
      </video>

      <VideoPlayerOverlays
        playing={playing}
        currentTime={currentTime}
        ended={ended}
        railActive={railActive}
        centerCue={centerCue}
        reduced={reduced}
        activeCaption={activeCaption}
        hudVisible={hudVisible}
        buffering={buffering}
        bufferCanvasRef={bufferCanvasRef}
        bottomLineRef={bottomLineRef}
      />

      <VideoPlayerHud
        hudVisible={hudVisible}
        reduced={reduced}
        railActive={railActive}
        duration={duration}
        currentTime={currentTime}
        activeChapter={activeChapter}
        loupeChapter={loupeChapter}
        scrubTime={scrubTime}
        bookmarkPct={bookmarkPct}
        sortedChapters={sortedChapters}
        playing={playing}
        ended={ended}
        muted={muted}
        volume={volume}
        ready={ready}
        returnBookmark={returnBookmark}
        speedIdx={speedIdx}
        hasCaptions={hasCaptions}
        captionsOn={captionsOn}
        pipSupported={pipSupported}
        fullscreen={fullscreen}
        railHitRef={railHitRef}
        loupeWrapRef={loupeWrapRef}
        loupeCanvasRef={loupeCanvasRef}
        railBoxRef={railBoxRef}
        filmstripCanvasRef={filmstripCanvasRef}
        playedBarRef={playedBarRef}
        needleRef={needleRef}
        controlsHoverRef={controlsHoverRef}
        bumpHud={bumpHud}
        handleRailPointerMove={handleRailPointerMove}
        handleRailPointerDown={handleRailPointerDown}
        handleRailPointerUp={handleRailPointerUp}
        handleRailPointerLeave={handleRailPointerLeave}
        togglePlay={togglePlay}
        setMuted={setMuted}
        setVolume={setVolume}
        jumpBackToBookmark={jumpBackToBookmark}
        cycleSpeed={cycleSpeed}
        setCaptionsOn={setCaptionsOn}
        togglePiP={togglePiP}
        toggleFullscreen={toggleFullscreen}
      />

      <span className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </span>
    </div>
  );
}

export default VideoPlayer;

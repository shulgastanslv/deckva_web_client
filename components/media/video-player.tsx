"use client";

import * as React from "react";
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
  createSpring,
  interactionIcon,
  useInteractionActivity,
  useInteractionReducedMotion,
  type Spring,
} from "@/components/effects/ui-interaction-motion";
import { cn } from "@/lib/utils";
import { playSound } from "@/components/effects/ui-sounds";

/* ─────────────────────────────────────────────────────────
 * VIDEO PLAYER: hairline-to-filmstrip optical video player
 *
 *   scrubber   at rest, a razor-clean 3px hairline segmented by
 *              chapter micro-gaps. Hover or scrub and it springs
 *              open into a live optical filmstrip of the video's
 *              real frames (extracted client-side from a hidden
 *              copy and cached per src, with CORS-safe fallback to
 *              `thumbnails` or an architectural Bayer rail), plus
 *              a magnified preview loupe with chapter & timestamp.
 *
 *   bookmark   jumping more than 2.5s leaves a subtle hairline
 *              notch where you came from and a one-tap return pill
 *              ("Back to 0:04") so exploring never loses your spot.
 *
 *   buffering  while loading or buffering, a fine 1.5px 8×8 Bayer
 *              optical veil breathes softly over the stage and
 *              sleeps completely at 0% CPU once frames arrive.
 * ───────────────────────────────────────────────────────── */

export interface VideoChapter {
  /** Start timestamp in seconds. */
  time: number;
  /** Short chapter name shown on the filmstrip loupe and control bar. */
  title: string;
}

export interface VideoCaption {
  /** Start timestamp in seconds. */
  start: number;
  /** End timestamp in seconds. */
  end: number;
  /** Caption text line(s). */
  text: string;
}

export interface VideoPlayerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onTimeUpdate" | "onError"> {
  /** Video URL (MP4 / WebM). */
  src: string;
  /** Optional poster image URL shown before first playback. */
  poster?: string;
  /** Chapter markers rendered as hairline gaps along the timeline and named in the scrub loupe. */
  chapters?: VideoChapter[];
  /** Inline timed captions rendered above the controls bar. */
  captions?: VideoCaption[];
  /** Standard WebVTT (.vtt) captions URL (parsed client-side if CORS permits, plus native <track>). */
  captionSrc?: string;
  /** Pre-generated thumbnail image URLs distributed across the timeline (fallback for non-CORS videos). */
  thumbnails?: string[];
  /** Number of frames to extract into the client-side filmstrip cache (default 10). */
  filmstripFrames?: number;
  /** CSS aspect-ratio for the frame before metadata arrives (default "16 / 10"). */
  aspectRatio?: string;
  /** Start muted (default false; required by browsers when autoPlay is true). */
  muted?: boolean;
  /** Attempt automatic playback on mount (default false). */
  autoPlay?: boolean;
  /** Loop playback at end (default false). */
  loop?: boolean;
  /** Initial captions visibility when captions are provided (default false). */
  defaultCaptions?: boolean;
  /** Accessible title describing the video. */
  label?: string;
  /** Opt-in quiet Web Audio ticks on seek, bookmark return and speed change (from ui-sounds.ts). */
  sound?: boolean;
  onPlayChange?: (playing: boolean) => void;
  onTimeChange?: (currentTime: number, duration: number) => void;
}

const subscribeNoop = () => () => {};
const getPipEnabled = () => typeof document !== "undefined" && Boolean(document.pictureInPictureEnabled);

const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;
const THUMB_W = 160;
const THUMB_H = 100;

type FrameSource = HTMLCanvasElement | HTMLImageElement;
const filmstripCache = new Map<string, FrameSource[]>();

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = whole % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function parseVttTime(raw: string): number {
  const parts = raw.trim().replace(",", ".").split(":").map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] ?? 0;
}

function parseVtt(vtt: string): VideoCaption[] {
  const blocks = vtt.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const cues: VideoCaption[] = [];
  for (const block of blocks) {
    const lines = block.trim().split("\n");
    const timeIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeIdx === -1) continue;
    const [startRaw, endRaw] = lines[timeIdx].split("-->");
    const start = parseVttTime(startRaw);
    const end = parseVttTime((endRaw || "").split(/\s+/)[0] || "0");
    const text = lines
      .slice(timeIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (text && end > start) cues.push({ start, end, text });
  }
  return cues;
}

function isSameOriginUrl(src: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return new URL(src, window.location.href).origin === window.location.origin;
  } catch {
    return true;
  }
}

/* ── 8×8 Bayer optical buffering veil utilities ── */

const BAYER8: Float32Array = (() => {
  const m = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21],
  ];
  const out = new Float32Array(64);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      out[(y << 3) | x] = (m[y][x] + 0.5) / 64;
    }
  }
  return out;
})();

const IS_LE = (() => {
  const b = new ArrayBuffer(4);
  new Uint32Array(b)[0] = 0x0a0b0c0d;
  return new Uint8Array(b)[0] === 0x0d;
})();

function packRgba(r: number, g: number, b: number, a: number): number {
  const ri = r < 0 ? 0 : r > 255 ? 255 : r | 0;
  const gi = g < 0 ? 0 : g > 255 ? 255 : g | 0;
  const bi = b < 0 ? 0 : b > 255 ? 255 : b | 0;
  const ai = a < 0 ? 0 : a > 255 ? 255 : a | 0;
  return IS_LE ? ((ai << 24) | (bi << 16) | (gi << 8) | ri) >>> 0 : ((ri << 24) | (gi << 16) | (bi << 8) | ai) >>> 0;
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const clamp01 = (v: number) => (Number.isFinite(v) ? clamp(v, 0, 1) : 0);

function drawCover(ctx: CanvasRenderingContext2D, src: FrameSource, dx: number, dy: number, dw: number, dh: number) {
  const sw = src instanceof HTMLCanvasElement ? src.width : src.naturalWidth;
  const sh = src instanceof HTMLCanvasElement ? src.height : src.naturalHeight;
  if (sw <= 0 || sh <= 0) return;
  const scale = Math.max(dw / sw, dh / sh);
  const cw = dw / scale;
  const ch = dh / scale;
  const sx = (sw - cw) * 0.5;
  const sy = (sh - ch) * 0.5;
  ctx.drawImage(src, sx, sy, cw, ch, dx, dy, dw, dh);
}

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
  const [speedIdx, setSpeedIdx] = React.useState(1); // 1x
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

  // Optional WebVTT fetch for captionSrc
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

  // If the browser finished loading metadata from cache before React hydrated, sync duration via event
  React.useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 1 && Number.isFinite(v.duration) && v.duration > 0) {
      v.dispatchEvent(new Event("durationchange"));
    }
  }, [src]);

  // Synchronise video playback speed & volume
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

  // Helper: active chapter for any timestamp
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

  // Paint the full horizontal optical filmstrip canvas (cached frames + chapter micro-gaps)
  const paintFilmstrip = React.useCallback(() => {
    const canvas = filmstripCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = 38;
    if (w <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const frames = framesRef.current;
    if (frames.length > 0) {
      const tileW = w / frames.length;
      for (let i = 0; i < frames.length; i++) {
        drawCover(ctx, frames[i], i * tileW, 0, tileW + 0.6, h);
      }
      // Subtle top/bottom cinematic frame vignette
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(0,0,0,0.22)");
      grad.addColorStop(0.5, "rgba(0,0,0,0.04)");
      grad.addColorStop(1, "rgba(0,0,0,0.28)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Crisp architectural Bayer fallback strip (while frames extract or on non-CORS CDNs)
      ctx.fillStyle = "rgba(24, 24, 27, 0.9)";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      for (let y = 3; y < h - 2; y += 4) {
        for (let x = 2; x < w - 2; x += 4) {
          const b = BAYER8[(((y >> 2) & 7) << 3) | ((x >> 2) & 7)];
          if (b < 0.35 + 0.25 * Math.sin(x * 0.03)) ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    }

    // Dim the unplayed portion slightly so current progress reads immediately inside the filmstrip
    const dur = durationRef.current;
    const ratio = dur > 0 ? clamp01(currentTimeRef.current / dur) : 0;
    const playedX = ratio * w;
    if (playedX < w) {
      ctx.fillStyle = "rgba(9, 9, 11, 0.44)";
      ctx.fillRect(playedX, 0, w - playedX, h);
    }

    // Crisp hairline white played indicator line
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fillRect(Math.max(0, playedX - 1), 0, 2, h);

    // Chapter boundary micro-gaps
    if (dur > 0 && sortedChapters.length > 1) {
      ctx.fillStyle = "rgba(9, 9, 11, 0.92)";
      for (let i = 1; i < sortedChapters.length; i++) {
        const cx = clamp01(sortedChapters[i].time / dur) * w;
        ctx.fillRect(Math.round(cx) - 1, 0, 2, h);
      }
    }
  }, [sortedChapters]);

  // Paint the magnified preview still inside the floating scrub loupe
  const paintLoupe = React.useCallback((ratio: number) => {
    const canvas = loupeCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(THUMB_W * dpr) || canvas.height !== Math.round(THUMB_H * dpr)) {
      canvas.width = Math.round(THUMB_W * dpr);
      canvas.height = Math.round(THUMB_H * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, THUMB_W, THUMB_H);

    const frames = framesRef.current;
    if (frames.length > 0) {
      const idx = clamp(Math.round(ratio * (frames.length - 1)), 0, frames.length - 1);
      drawCover(ctx, frames[idx], 0, 0, THUMB_W, THUMB_H);
    } else if (videoRef.current && videoRef.current.readyState >= 2) {
      try {
        ctx.drawImage(videoRef.current, 0, 0, THUMB_W, THUMB_H);
      } catch {
        // Non-CORS video: keep sleek dark still frame
      }
    }
  }, []);

  // Client-side filmstrip frame extraction (runs on a hidden copy, cached per src; CORS-safe fallback to `thumbnails`)
  React.useEffect(() => {
    let cancelled = false;

    const cacheKey = thumbnails?.length ? `thumbs:${thumbnails.join("|")}` : `video:${src}:${filmstripFrames}`;
    const cached = filmstripCache.get(cacheKey);
    if (cached && cached.length > 0) {
      framesRef.current = cached;
      paintFilmstrip();
      return;
    }

    framesRef.current = [];
    paintFilmstrip();

    // Path A: Caller supplied thumbnail URLs (ideal for non-CORS CDNs)
    if (thumbnails && thumbnails.length > 0) {
      const loaded: FrameSource[] = [];
      let done = 0;
      thumbnails.forEach((url, idx) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return;
          loaded[idx] = img;
          done++;
          if (done === thumbnails.length) {
            const clean = loaded.filter(Boolean);
            framesRef.current = clean;
            filmstripCache.set(cacheKey, clean);
            paintFilmstrip();
          }
        };
        img.onerror = () => {
          done++;
        };
        img.src = url;
      });
      return () => {
        cancelled = true;
      };
    }

    // Path B: Extract real frames sequentially from a detached hidden <video>
    const count = clamp(filmstripFrames, 6, 16);
    const probe = document.createElement("video");
    probe.muted = true;
    probe.playsInline = true;
    probe.preload = "auto";
    if (!isSameOriginUrl(src)) probe.crossOrigin = "anonymous";

    const cleanupProbe = () => {
      probe.pause();
      probe.removeAttribute("src");
      probe.load();
    };

    const extract = async () => {
      try {
        await new Promise<void>((resolve, reject) => {
          probe.onloadeddata = () => resolve();
          probe.onerror = () => reject(new Error("probe load failed"));
          probe.src = src;
        });
        if (cancelled) return;
        const dur = probe.duration;
        if (!Number.isFinite(dur) || dur <= 0) return;

        const collected: FrameSource[] = [];
        for (let i = 0; i < count; i++) {
          if (cancelled) return;
          const targetT = count === 1 ? dur * 0.5 : (i / (count - 1)) * Math.max(0.05, dur - 0.14) + 0.06;
          await new Promise<void>((resolve) => {
            const done = () => {
              window.clearTimeout(timer);
              probe.removeEventListener("seeked", done);
              resolve();
            };
            const timer = window.setTimeout(done, 1500);
            probe.addEventListener("seeked", done, { once: true });
            try {
              probe.currentTime = clamp(targetT, 0, Math.max(0, dur - 0.05));
            } catch {
              done();
            }
          });
          if (cancelled) return;

          const tile = document.createElement("canvas");
          tile.width = THUMB_W;
          tile.height = THUMB_H;
          const tctx = tile.getContext("2d");
          if (!tctx) continue;

          // Verify pixel readability (throws SecurityError on tainted cross-origin stream -> clean fallback)
          const vw = probe.videoWidth || THUMB_W;
          const vh = probe.videoHeight || THUMB_H;
          const scale = Math.max(THUMB_W / vw, THUMB_H / vh);
          const cw = THUMB_W / scale;
          const ch = THUMB_H / scale;
          tctx.drawImage(probe, (vw - cw) * 0.5, (vh - ch) * 0.5, cw, ch, 0, 0, THUMB_W, THUMB_H);
          if (i === 0) tctx.getImageData(0, 0, 1, 1);

          collected.push(tile);
          framesRef.current = [...collected];
          if (i === 0 || i === count - 1) paintFilmstrip();
        }
        if (!cancelled && collected.length > 0) {
          filmstripCache.set(cacheKey, collected);
          paintFilmstrip();
        }
      } catch {
        // Cross-origin without CORS: stay cleanly on architectural Bayer rail with zero console noise
      } finally {
        cleanupProbe();
      }
    };

    void extract();
    return () => {
      cancelled = true;
      cleanupProbe();
    };
  }, [src, thumbnails, filmstripFrames, paintFilmstrip]);

  React.useEffect(() => {
    const el = railHitRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => paintFilmstrip());
    ro.observe(el);
    return () => ro.disconnect();
  }, [paintFilmstrip]);

  // Spring driving the signature Hairline (3px) <-> Optical Filmstrip (38px) expansion + Loupe reveal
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

  // Optical 8×8 Bayer buffering veil (sleeps completely at 0% CPU when not buffering!)
  React.useEffect(() => {
    const canvas = bufferCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !onScreen || reduced || !buffering) {
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const gridCanvas = document.createElement("canvas");
    const gridCtx = gridCanvas.getContext("2d");
    if (!gridCtx) return;

    let raf = 0;
    let time = 0;
    let last = 0;
    let gCols = 0;
    let gRows = 0;
    let gridImg: ImageData | null = null;
    let gridU32: Uint32Array | null = null;

    const tick = (now: number) => {
      const dt = last ? Math.min(1 / 24, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;

      const rect = canvas.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const pitch = 3;
        const cols = Math.max(1, Math.ceil(w / pitch));
        const rows = Math.max(1, Math.ceil(h / pitch));
        if (cols !== gCols || rows !== gRows || !gridImg || !gridU32) {
          gCols = cols;
          gRows = rows;
          gridCanvas.width = cols;
          gridCanvas.height = rows;
          gridImg = gridCtx.createImageData(cols, rows);
          gridU32 = new Uint32Array(gridImg.data.buffer);
        }
        const u32 = gridU32;
        u32.fill(0);
        const scanU = ((time * 0.72) % 1.4) - 0.2;
        for (let r = 0; r < rows; r++) {
          const v = (r + 0.5) / rows;
          const bRow = (r & 7) << 3;
          const rowOff = r * cols;
          for (let c = 0; c < cols; c++) {
            const u = (c + 0.5) / cols;
            const d = u - scanU;
            const band = Math.exp(-(d * d) / 0.032);
            const sheen = 0.14 + 0.12 * Math.sin(u * 5 + v * 3 + time * 1.4) + band * 0.42;
            const bayer = BAYER8[bRow | (c & 7)];
            const hit = clamp01((sheen - bayer + 0.05) / 0.14);
            if (hit > 0.02) {
              const alpha = hit * (0.28 + band * 0.46) * 255;
              u32[rowOff + c] = packRgba(220, 228, 244, alpha);
            }
          }
        }
        gridCtx.putImageData(gridImg, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(gridCanvas, 0, 0, cols * pitch, rows * pitch);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [buffering, onScreen, reduced]);

  // Smooth 60fps direct-DOM playhead sync while playing (zero React state churn per frame!)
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

  // HUD auto-hide timer while playing (derived: always visible when paused, fades after 2.4s idle during playback)
  const bumpHud = React.useCallback(
    (keepOpen = false) => {
      setHudHidden(false);
      window.clearTimeout(hudTimerRef.current);
      if (keepOpen || !playing || controlsHoverRef.current || scrubbingRef.current) return;
      hudTimerRef.current = window.setTimeout(() => {
        if (!controlsHoverRef.current && !scrubbingRef.current) setHudHidden(true);
      }, 2400);
    },
    [playing],
  );

  React.useEffect(() => {
    window.clearTimeout(hudTimerRef.current);
    if (!playing) return;
    hudTimerRef.current = window.setTimeout(() => {
      if (!controlsHoverRef.current && !scrubbingRef.current) setHudHidden(true);
    }, 2400);
    return () => window.clearTimeout(hudTimerRef.current);
  }, [playing]);

  // Fullscreen listener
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

  const togglePlay = React.useCallback(
    (showCue = false) => {
      const v = videoRef.current;
      if (!v) return;
      if (v.paused || v.ended) {
        if (v.ended) v.currentTime = 0;
        void v.play().catch(() => {});
        if (showCue) flashCenterCue("play");
      } else {
        v.pause();
        if (showCue) flashCenterCue("pause");
      }
      bumpHud();
    },
    [flashCenterCue, bumpHud],
  );

  const seekTo = React.useCallback(
    (targetTime: number, recordBookmark = true) => {
      const v = videoRef.current;
      const dur = v?.duration || durationRef.current;
      if (!v || !Number.isFinite(dur) || dur <= 0) return;
      const clamped = clamp(targetTime, 0, dur);
      if (recordBookmark && Math.abs(clamped - v.currentTime) >= 2.5) {
        setReturnBookmark(v.currentTime);
      }
      v.currentTime = clamped;
      setCurrentTime(clamped);
      syncProgressDom(clamped, dur);
      if (ended && clamped < dur - 0.1) setEnded(false);
    },
    [ended, syncProgressDom],
  );

  const jumpBackToBookmark = React.useCallback(() => {
    if (returnBookmark === null) return;
    const target = returnBookmark;
    setReturnBookmark(null);
    seekTo(target, false);
    if (sound) playSound("pop", 0.32);
    setLiveStatus(`Returned to ${formatClock(target)}`);
  }, [returnBookmark, seekTo, sound]);

  const cycleSpeed = React.useCallback(() => {
    setSpeedIdx((i) => {
      const next = (i + 1) % SPEEDS.length;
      if (sound) playSound("tick", 0.3);
      setLiveStatus(`Playback speed ${SPEEDS[next]}x`);
      return next;
    });
  }, [sound]);

  const toggleFullscreen = React.useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      void document.exitFullscreen?.().catch(() => {});
    } else {
      void el.requestFullscreen?.().catch(() => {});
    }
  }, [rootRef]);

  const togglePiP = React.useCallback(() => {
    const v = videoRef.current;
    if (!v || !document.pictureInPictureEnabled) return;
    if (document.pictureInPictureElement === v) {
      void document.exitPictureInPicture?.().catch(() => {});
    } else {
      void v.requestPictureInPicture?.().catch(() => {});
    }
  }, []);

  // Scrubber pointer position -> loupe position & frame preview
  const updateHoverFromClientX = React.useCallback(
    (clientX: number) => {
      const el = railHitRef.current;
      const dur = durationRef.current || videoRef.current?.duration || 0;
      if (!el || dur <= 0) return 0;
      const rect = el.getBoundingClientRect();
      const ratio = clamp01((clientX - rect.left) / Math.max(1, rect.width));
      hoverRatioRef.current = ratio;
      const t = ratio * dur;
      setScrubTime(t);

      // Position hover needle & clamped loupe directly via DOM for zero-lag 60fps tracking
      if (needleRef.current) {
        needleRef.current.style.left = `${(ratio * 100).toFixed(3)}%`;
        needleRef.current.style.opacity = "1";
      }
      if (loupeWrapRef.current) {
        const half = THUMB_W * 0.5 + 4;
        const clampedX = clamp(ratio * rect.width, half, Math.max(half, rect.width - half));
        loupeWrapRef.current.style.left = `${clampedX.toFixed(1)}px`;
      }
      paintLoupe(ratio);
      return t;
    },
    [paintLoupe],
  );

  const handleRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    railHoverRef.current = true;
    setRailActive(true);
    const t = updateHoverFromClientX(e.clientX);
    if (scrubbingRef.current) {
      seekTo(t, false);
    }
  };

  const handleRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubbingRef.current = true;
    prevSeekStartRef.current = videoRef.current?.currentTime ?? currentTimeRef.current;
    setRailActive(true);
    const t = updateHoverFromClientX(e.clientX);
    seekTo(t, false);
    if (sound) playSound("tick", 0.28);
  };

  const handleRailPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* Safari: Invalid pointer id race */
    }
    const startT = prevSeekStartRef.current;
    const endT = videoRef.current?.currentTime ?? currentTimeRef.current;
    if (startT !== null && Math.abs(endT - startT) >= 2.5) {
      setReturnBookmark(startT);
    }
    prevSeekStartRef.current = null;
    if (!railHoverRef.current) {
      setRailActive(false);
      setScrubTime(null);
      if (needleRef.current) needleRef.current.style.opacity = "0";
    }
    bumpHud();
  };

  const handleRailPointerLeave = () => {
    railHoverRef.current = false;
    if (!scrubbingRef.current) {
      setRailActive(false);
      setScrubTime(null);
      if (needleRef.current) needleRef.current.style.opacity = "0";
    }
  };

  // Stage tap / double-tap skip on touch
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-vp-controls]")) return;
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const side: "left" | "right" | null = relX < 0.28 ? "left" : relX > 0.72 ? "right" : null;

    if (side && tapHistoryRef.current && tapHistoryRef.current.side === side && now - tapHistoryRef.current.time < 320) {
      tapHistoryRef.current = null;
      const delta = side === "left" ? -10 : 10;
      seekTo(currentTimeRef.current + delta, true);
      flashCenterCue(side === "left" ? "back" : "fwd");
      if (sound) playSound("tick", 0.3);
      return;
    }
    if (side) tapHistoryRef.current = { time: now, side };
    togglePlay(true);
  };

  // Full keyboard navigation (J/K/L, Space, arrows, M, C, F, B, 0-9)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const key = e.key.toLowerCase();

    if (key === " " || key === "k") {
      e.preventDefault();
      togglePlay(true);
    } else if (key === "j") {
      e.preventDefault();
      seekTo(currentTimeRef.current - 10, true);
      flashCenterCue("back");
    } else if (key === "l") {
      e.preventDefault();
      seekTo(currentTimeRef.current + 10, true);
      flashCenterCue("fwd");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekTo(currentTimeRef.current - 5, true);
      flashCenterCue("back");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekTo(currentTimeRef.current + 5, true);
      flashCenterCue("fwd");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setMuted(false);
      setVolume((v) => clamp01(v + 0.1));
      bumpHud();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setVolume((v) => {
        const next = clamp01(v - 0.1);
        if (next === 0) setMuted(true);
        return next;
      });
      bumpHud();
    } else if (key === "m") {
      e.preventDefault();
      setMuted((m) => !m);
      bumpHud();
    } else if (key === "c" && hasCaptions) {
      e.preventDefault();
      setCaptionsOn((c) => !c);
      bumpHud();
    } else if (key === "f") {
      e.preventDefault();
      toggleFullscreen();
    } else if (key === "b" && returnBookmark !== null) {
      e.preventDefault();
      jumpBackToBookmark();
    } else if (e.key >= "0" && e.key <= "9" && durationRef.current > 0) {
      e.preventDefault();
      seekTo((Number(e.key) / 10) * durationRef.current, true);
      bumpHud();
    } else if (e.key === "Home") {
      e.preventDefault();
      seekTo(0, true);
      bumpHud();
    } else if (e.key === "End" && durationRef.current > 0) {
      e.preventDefault();
      seekTo(durationRef.current, true);
      bumpHud();
    } else if (e.key === ">") {
      e.preventDefault();
      setSpeedIdx((i) => Math.min(SPEEDS.length - 1, i + 1));
      bumpHud();
    } else if (e.key === "<") {
      e.preventDefault();
      setSpeedIdx((i) => Math.max(0, i - 1));
      bumpHud();
    }
  };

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
      {/* Native HTML5 video surface */}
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

      {/* Optical 8×8 Bayer buffering veil (0% CPU when not buffering) */}
      <canvas
        ref={bufferCanvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-300 ${
          buffering ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Initial resting Play pill (only when paused at 0:00 before playback or ended; yields cleanly when scrub loupe opens) */}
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
            {ended ? <RotateCcw className="size-5" strokeWidth={2} /> : <Play className="ml-0.5 size-5 fill-current" strokeWidth={1.8} />}
          </span>
        </div>
      )}

      {/* Brief center optical feedback cue on click / J / L skip */}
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

      {/* Live captions pill (fades cleanly out of the way while the magnified scrub loupe is active) */}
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

      {/* Ultra-minimal 2px bottom progress whisper when HUD hides during playback */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/12 transition-opacity duration-300 ${
          hudVisible ? "opacity-0" : "opacity-100"
        }`}
      >
        <div ref={bottomLineRef} className="h-full bg-white/85" style={{ width: "0%" }} />
      </div>

      {/* Hairline optical HUD */}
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
        {/* Signature Hairline-to-Filmstrip Scrubber */}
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
          {/* Floating Magnified Scrub Loupe (real frame + chapter title + timestamp) */}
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

          {/* Hairline rail -> springs vertically into 38px optical filmstrip */}
          <div
            ref={railBoxRef}
            className="relative w-full overflow-hidden border border-transparent bg-white/22"
            style={{ height: "3px", borderRadius: "999px" }}
          >
            {/* Extracted frames horizontal strip (fades in as rail springs open) */}
            <canvas
              ref={filmstripCanvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-[38px] w-full"
              style={{ opacity: 0 }}
            />

            {/* Hairline played progress bar (visible at rest; fades cleanly into filmstrip playhead) */}
            <div ref={playedBarRef} className="pointer-events-none absolute inset-y-0 left-0 bg-white" style={{ width: "0%" }} />

            {/* Chapter micro-gaps on the resting 3px hairline */}
            {duration > 0 &&
              sortedChapters.slice(1).map((ch) => (
                <span
                  key={ch.time}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-zinc-950"
                  style={{ left: `${clamp01(ch.time / duration) * 100}%` }}
                />
              ))}

            {/* Return-to-previous-spot bookmark notch */}
            {bookmarkPct !== null && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-amber-300 shadow-[0_0_6px_rgb(252_211_77/0.7)]"
                style={{ left: `${bookmarkPct}%` }}
              />
            )}

            {/* Hover scrub needle */}
            <div
              ref={needleRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgb(255_255_255/0.8)]"
              style={{ opacity: 0, left: "0%" }}
            />
          </div>
        </div>

        {/* Hairline Control Row */}
        <div className="flex items-center justify-between gap-2">
          {/* Left: Play/Pause, Volume, Clock, Chapter, Return Bookmark */}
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

            {/* Mute + hover-expanding hairline volume track */}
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

            {/* Tabular clock */}
            <span className="shrink-0 pl-1 font-mono text-[12px] tabular-nums text-white/85">
              {formatClock(currentTime)}
              <span className="mx-1 text-white/40">/</span>
              <span className="text-white/55">{ready ? formatClock(duration) : "0:00"}</span>
            </span>

            {/* Current chapter name (hidden on tiny widths) */}
            {activeChapter && (
              <span className="hidden min-w-0 truncate border-l border-white/15 pl-2.5 text-[12px] text-white/70 sm:inline">
                {activeChapter.title}
              </span>
            )}

            {/* One-tap Return-to-previous-spot pill */}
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

          {/* Right: Speed, Captions, PiP, Fullscreen */}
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

      <span className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </span>
    </div>
  );
}

export default VideoPlayer;

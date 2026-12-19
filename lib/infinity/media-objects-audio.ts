import {
  FabricText,
  Group,
  Rect,
  type FabricObject,
} from "fabric";

import {
  formatMediaClock,
  getMediaElement,
  type MediaMeta,
} from "@/lib/infinity/media-objects-meta";

const AUDIO_CARD_W = 360;
const AUDIO_CARD_H = 168;
const AUDIO_PAD = 14;
const WAVE_H = 88;
const WAVE_BARS = 64;

/** Deterministic fake peaks when decode fails. */
function syntheticPeaks(count: number, seed: string): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const out: number[] = [];
  for (let i = 0; i < count; i += 1) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const n = (h % 1000) / 1000;
    const envelope = 0.35 + 0.65 * Math.sin((i / count) * Math.PI);
    out.push(0.18 + envelope * (0.25 + n * 0.75));
  }
  return out;
}

async function extractAudioPeaks(
  url: string,
  count: number,
): Promise<number[]> {
  try {
    const res = await fetch(url);
    if (!res.ok) return syntheticPeaks(count, url);
    const buf = await res.arrayBuffer();
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return syntheticPeaks(count, url);
    const ctx = new Ctx();
    try {
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      const channel = decoded.getChannelData(0);
      const block = Math.max(1, Math.floor(channel.length / count));
      const peaks: number[] = [];
      for (let i = 0; i < count; i += 1) {
        let peak = 0;
        const start = i * block;
        const end = Math.min(channel.length, start + block);
        for (let j = start; j < end; j += 8) {
          const v = Math.abs(channel[j] ?? 0);
          if (v > peak) peak = v;
        }
        peaks.push(peak);
      }
      const max = Math.max(...peaks, 0.001);
      return peaks.map((p) => Math.max(0.12, p / max));
    } finally {
      void ctx.close();
    }
  } catch {
    return syntheticPeaks(count, url);
  }
}

function waitAudioMeta(audio: HTMLAudioElement): Promise<void> {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      audio.removeEventListener("loadedmetadata", done);
      audio.removeEventListener("error", done);
      resolve();
    };
    audio.addEventListener("loadedmetadata", done);
    audio.addEventListener("error", done);
    window.setTimeout(done, 2500);
  });
}



/** Update play glyph + clock on the fabric audio card. */
export function syncAudioPlayerChrome(obj: FabricObject): boolean {
  const meta = obj as MediaMeta;
  if (meta.infinityMediaKind !== "audio") return false;
  const el = getMediaElement(obj);
  if (!el) return false;
  let dirty = false;
  const playing = !el.paused && !el.ended;
  const playGlyph = meta.infinityAudioPlayGlyph;
  if (playGlyph) {
    const next = playing ? "❚❚" : "▶";
    if (playGlyph.text !== next) {
      playGlyph.set({ text: next });
      dirty = true;
    }
  }
  const timeText = meta.infinityAudioTimeText;
  if (timeText) {
    const next = `${formatMediaClock(el.currentTime)} / ${formatMediaClock(el.duration || 0)}`;
    if (timeText.text !== next) {
      timeText.set({ text: next });
      dirty = true;
    }
  }
  const bars = meta.infinityAudioWaveBars;
  if (bars && bars.length > 0 && Number.isFinite(el.duration) && el.duration > 0) {
    const progress = Math.min(1, Math.max(0, el.currentTime / el.duration));
    const activeUntil = Math.floor(progress * bars.length);
    for (let i = 0; i < bars.length; i += 1) {
      const bar = bars[i]!;
      const fill = i <= activeUntil && playing ? "#171717" : "#A3A3A3";
      if (bar.fill !== fill) {
        bar.set({ fill });
        dirty = true;
      }
    }
  }
  return dirty;
}

/**
 * Minimal white audio card: waveform well + play / mute glyphs + clock.
 * Matches the Lovart/Figma-style reference player on canvas.
 */
export async function createAudioFabricObject(
  url: string,
  left: number,
  top: number,
  label = "Audio",
): Promise<Group> {
  const audio = document.createElement("audio");
  audio.src = url;
  audio.preload = "auto";
  audio.loop = false;

  const peaksPromise = extractAudioPeaks(url, WAVE_BARS);
  await waitAudioMeta(audio);
  const peaks = await peaksPromise;

  const w = AUDIO_CARD_W;
  const h = AUDIO_CARD_H;
  const waveW = w - AUDIO_PAD * 2;
  const waveTop = AUDIO_PAD;
  const controlsTop = AUDIO_PAD + WAVE_H + 10;

  const bg = new Rect({
    width: w,
    height: h,
    rx: 18,
    ry: 18,
    fill: "#FFFFFF",
    stroke: "#E5E5E5",
    strokeWidth: 1,
    shadow: undefined,
  });

  const waveWell = new Rect({
    left: AUDIO_PAD,
    top: waveTop,
    width: waveW,
    height: WAVE_H,
    rx: 12,
    ry: 12,
    fill: "#F4F4F5",
    strokeWidth: 0,
  });

  const barGap = 2;
  const barW = Math.max(2, (waveW - 16 - (WAVE_BARS - 1) * barGap) / WAVE_BARS);
  const bars: Rect[] = [];
  const midY = waveTop + WAVE_H / 2;
  for (let i = 0; i < WAVE_BARS; i += 1) {
    const amp = peaks[i] ?? 0.3;
    const barH = Math.max(4, amp * (WAVE_H - 28));
    const bar = new Rect({
      left: AUDIO_PAD + 8 + i * (barW + barGap),
      top: midY - barH / 2,
      width: barW,
      height: barH,
      rx: 1,
      ry: 1,
      fill: "#A3A3A3",
      strokeWidth: 0,
    });
    bars.push(bar);
  }

  const playGlyph = new FabricText("▶", {
    left: 20,
    top: controlsTop + 2,
    fontSize: 16,
    fontFamily: "system-ui, sans-serif",
    fill: "#171717",
    fontWeight: 600,
  });

  const timeText = new FabricText(
    `${formatMediaClock(0)} / ${formatMediaClock(audio.duration || 0)}`,
    {
      left: w - AUDIO_PAD,
      top: controlsTop + 4,
      originX: "right",
      fontSize: 13,
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fill: "#737373",
      fontWeight: 400,
    },
  );

  const group = new Group(
    [bg, waveWell, ...bars, playGlyph, timeText],
    {
      left,
      top,
      selectable: true,
      objectCaching: false,
      subTargetCheck: false,
    },
  );

  const meta = group as unknown as MediaMeta;
  meta.infinityKind = "audio";
  meta.infinityMediaSrc = url;
  meta.infinityMediaKind = "audio";
  meta.infinityMediaEl = audio;
  meta.infinityAudioTimeText = timeText;
  meta.infinityAudioPlayGlyph = playGlyph;
  meta.infinityAudioWaveBars = bars;
  meta.name = label.replace(/\.[^.]+$/, "").slice(0, 48) || "audio";
  return group;
}

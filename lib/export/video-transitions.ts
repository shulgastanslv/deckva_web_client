export type SlideTransitionId =
  | "none"
  | "fade"
  | "slide-left"
  | "slide-up"
  | "wipe"
  | "zoom";

/** Where the playhead sits on the carousel timeline. */
export type TimelineFrame = {
  index: number;
  next: number | null;
  /** 0..1 while blending into `next`; 0 during hold. */
  progress: number;
  phase: "hold" | "transition";
  /** Active gap transition (meaningful in `transition` phase). */
  transition: SlideTransitionId;
};

export const SLIDE_TRANSITIONS: {
  id: SlideTransitionId;
  label: string;
  hint: string;
  short: string;
}[] = [
  { id: "none", label: "Cut", short: "Cut", hint: "Hard cut, no blend" },
  { id: "fade", label: "Fade", short: "Fade", hint: "Crossfade between slides" },
  {
    id: "slide-left",
    label: "Slide left",
    short: "Left",
    hint: "Push in from the right",
  },
  {
    id: "slide-up",
    label: "Slide up",
    short: "Up",
    hint: "Push in from below",
  },
  { id: "wipe", label: "Wipe", short: "Wipe", hint: "Horizontal wipe reveal" },
  {
    id: "zoom",
    label: "Zoom",
    short: "Zoom",
    hint: "Zoom out into the next slide",
  },
];

export function transitionLabel(id: SlideTransitionId): string {
  return SLIDE_TRANSITIONS.find((item) => item.id === id)?.short ?? id;
}

export function blendSecondsFor(
  transition: SlideTransitionId,
  transitionSeconds: number,
): number {
  return transition === "none" ? 0 : Math.max(0, transitionSeconds);
}

export function totalTimelineSeconds(
  slideCount: number,
  secondsPerSlide: number,
  transitionSeconds: number,
  gaps: SlideTransitionId[],
  fallback: SlideTransitionId = "fade",
): number {
  if (slideCount <= 0) return 0;
  const hold = Math.max(0.4, secondsPerSlide);
  let total = slideCount * hold;
  for (let i = 0; i < slideCount - 1; i++) {
    const gap = gaps[i] ?? fallback;
    total += blendSecondsFor(gap, transitionSeconds);
  }
  return total;
}

export function resolveTimelineFrame(
  time: number,
  slideCount: number,
  secondsPerSlide: number,
  transitionSeconds: number,
  gaps: SlideTransitionId[],
  fallback: SlideTransitionId = "fade",
): TimelineFrame {
  if (slideCount <= 0) {
    return {
      index: 0,
      next: null,
      progress: 0,
      phase: "hold",
      transition: fallback,
    };
  }
  const hold = Math.max(0.4, secondsPerSlide);
  let t = Math.max(0, time);
  let i = 0;
  while (i < slideCount - 1) {
    const gap = gaps[i] ?? fallback;
    const xfade = blendSecondsFor(gap, transitionSeconds);
    if (t < hold) {
      return {
        index: i,
        next: i + 1,
        progress: 0,
        phase: "hold",
        transition: gap,
      };
    }
    t -= hold;
    if (xfade > 0 && t < xfade) {
      return {
        index: i,
        next: i + 1,
        progress: t / xfade,
        phase: "transition",
        transition: gap,
      };
    }
    if (xfade > 0) t -= xfade;
    i += 1;
  }
  return {
    index: slideCount - 1,
    next: null,
    progress: 0,
    phase: "hold",
    transition: fallback,
  };
}

/** Draw a transition frame from `from` → `to` at progress 0..1. */
export function drawTransitionFrame(
  ctx: CanvasRenderingContext2D,
  from: CanvasImageSource,
  to: CanvasImageSource,
  progress: number,
  size: { width: number; height: number },
  transition: SlideTransitionId,
) {
  const t = Math.min(1, Math.max(0, progress));
  const { width: w, height: h } = size;
  ctx.clearRect(0, 0, w, h);

  if (transition === "none" || t <= 0) {
    ctx.drawImage(from, 0, 0, w, h);
    return;
  }
  if (t >= 1) {
    ctx.drawImage(to, 0, 0, w, h);
    return;
  }

  switch (transition) {
    case "fade": {
      ctx.globalAlpha = 1 - t;
      ctx.drawImage(from, 0, 0, w, h);
      ctx.globalAlpha = t;
      ctx.drawImage(to, 0, 0, w, h);
      ctx.globalAlpha = 1;
      break;
    }
    case "slide-left": {
      ctx.drawImage(from, -w * t, 0, w, h);
      ctx.drawImage(to, w * (1 - t), 0, w, h);
      break;
    }
    case "slide-up": {
      ctx.drawImage(from, 0, -h * t, w, h);
      ctx.drawImage(to, 0, h * (1 - t), w, h);
      break;
    }
    case "wipe": {
      ctx.drawImage(from, 0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w * t, h);
      ctx.clip();
      ctx.drawImage(to, 0, 0, w, h);
      ctx.restore();
      break;
    }
    case "zoom": {
      const scale = 1 + t * 0.35;
      const dw = w * scale;
      const dh = h * scale;
      ctx.globalAlpha = 1 - t;
      ctx.drawImage(from, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = t;
      const zin = 1.2 - t * 0.2;
      const zw = w * zin;
      const zh = h * zin;
      ctx.drawImage(to, (w - zw) / 2, (h - zh) / 2, zw, zh);
      ctx.globalAlpha = 1;
      break;
    }
    default:
      ctx.drawImage(to, 0, 0, w, h);
  }
}

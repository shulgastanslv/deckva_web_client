import { Shadow, type FabricObject } from "fabric";

import {
  applyImageFx,
  DEFAULT_IMAGE_FX,
  isFabricImage,
  readImageFx,
  type ImageFxState,
} from "@/lib/infinity/image-fx";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  applyFrameBackground,
  type FrameBgMeta,
} from "@/lib/infinity/frame-bg";

export type ObjectFxState = ImageFxState;

export const DEFAULT_OBJECT_FX = DEFAULT_IMAGE_FX;

type FxMeta = FabricObject & {
  infinityImageFx?: Partial<ImageFxState>;
  infinityBaseFill?: string;
  fill?: unknown;
  opacity?: number;
  shadow?: Shadow | null;
};

/** Frames, figures (shapes), and images can all carry FX state. */
export function supportsObjectFx(obj: FabricObject | null | undefined): boolean {
  if (!obj) return false;
  if (isFabricImage(obj)) return true;
  if (isInfinityFrame(obj)) return true;
  const type = obj.type;
  return (
    type === "rect" ||
    type === "ellipse" ||
    type === "triangle" ||
    type === "polygon" ||
    type === "path" ||
    type === "line"
  );
}

export function readObjectFx(obj: FabricObject): ObjectFxState {
  return readImageFx(obj);
}

function clamp(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function parseHex(color: string): { r: number; g: number; b: number } | null {
  const raw = color.trim();
  const short = /^#([0-9a-f]{3})$/i.exec(raw);
  if (short?.[1]) {
    const [r, g, b] = short[1].split("").map((c) => parseInt(c + c, 16));
    return { r: r!, g: g!, b: b! };
  }
  const full = /^#([0-9a-f]{6})$/i.exec(raw);
  if (full?.[1]) {
    return {
      r: parseInt(full[1].slice(0, 2), 16),
      g: parseInt(full[1].slice(2, 4), 16),
      b: parseInt(full[1].slice(4, 6), 16),
    };
  }
  return null;
}

function toHex(r: number, g: number, b: number) {
  const h = (n: number) =>
    Math.round(clamp(n, 0, 255))
      .toString(16)
      .padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number) {
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255,
  };
}

function adjustFill(
  base: string,
  state: ObjectFxState,
): string {
  const rgb = parseHex(base);
  if (!rgb) return base;
  let { r, g, b } = rgb;
  const hsl = rgbToHsl(r, g, b);

  if (state.preset === "grayscale") {
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    r = gray;
    g = gray;
    b = gray;
  } else if (state.preset === "sepia" || state.preset === "vintage" || state.preset === "polaroid") {
    const tr = 0.393 * r + 0.769 * g + 0.189 * b;
    const tg = 0.349 * r + 0.686 * g + 0.168 * b;
    const tb = 0.272 * r + 0.534 * g + 0.131 * b;
    r = tr;
    g = tg;
    b = tb;
  } else {
    const sat = clamp(hsl.s + state.saturation / 100, 0, 1);
    const light = clamp(hsl.l + state.brightness / 200, 0, 1);
    const contrast = 1 + state.contrast / 100;
    const next = hslToRgb(hsl.h, sat, light);
    r = (next.r - 128) * contrast + 128;
    g = (next.g - 128) * contrast + 128;
    b = (next.b - 128) * contrast + 128;
  }

  return toHex(r, g, b);
}

function applyShapeFx(obj: FabricObject, state: ObjectFxState) {
  const meta = obj as FxMeta;
  const rawFill = meta.fill;
  if (typeof rawFill === "string" && rawFill && rawFill !== "transparent") {
    if (!meta.infinityBaseFill) meta.infinityBaseFill = rawFill;
    const base = meta.infinityBaseFill;
    if (typeof base === "string") {
      obj.set("fill", adjustFill(base, state));
    }
  }

  const blur = state.blur / 100;
  const vignette = state.vignette / 100;
  if (blur > 0 || vignette > 0) {
    obj.set(
      "shadow",
      new Shadow({
        color: `rgba(0,0,0,${0.15 + vignette * 0.55})`,
        blur: 4 + blur * 36 + vignette * 18,
        offsetX: 0,
        offsetY: 0,
      }),
    );
  } else {
    obj.set("shadow", null);
  }

  obj.set("opacity", clamp(1 - vignette * 0.15, 0.4, 1));
  meta.infinityImageFx = { ...state };
}

/** Apply FX to the active object — images use filters; frames/figures use fill/shadow. */
export async function applyObjectFx(
  obj: FabricObject,
  partial: Partial<ObjectFxState>,
): Promise<ObjectFxState> {
  const state: ObjectFxState = { ...readObjectFx(obj), ...partial };
  state.blur = clamp(state.blur, 0, 100);
  state.vignette = clamp(state.vignette, 0, 100);
  state.brightness = clamp(state.brightness, -100, 100);
  state.contrast = clamp(state.contrast, -100, 100);
  state.saturation = clamp(state.saturation, -100, 100);

  if (isFabricImage(obj)) {
    return applyImageFx(obj, state);
  }

  const frame = obj as FrameBgMeta;
  if (
    isInfinityFrame(obj) &&
    typeof frame.infinityFrameBgSrc === "string" &&
    frame.infinityFrameBgSrc.trim()
  ) {
    (obj as FxMeta).infinityImageFx = { ...state };
    obj.set("shadow", null);
    obj.set("opacity", 1);
    await applyFrameBackground(frame);
    obj.setCoords();
    return state;
  }

  applyShapeFx(obj, state);
  obj.setCoords();
  return state;
}

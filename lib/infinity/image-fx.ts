import {
  FabricImage,
  filters,
  type FabricObject,
} from "fabric";

export type ImageFxPreset =
  | "none"
  | "grayscale"
  | "sepia"
  | "vintage"
  | "polaroid";

export type ImageFxState = {
  blur: number;
  vignette: number;
  brightness: number;
  contrast: number;
  saturation: number;
  preset: ImageFxPreset;
};

export const DEFAULT_IMAGE_FX: ImageFxState = {
  blur: 0,
  vignette: 0,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  preset: "none",
};

type FxMeta = FabricObject & {
  infinityImageFx?: Partial<ImageFxState>;
  filters?: unknown[];
  applyFilters?: () => void;
  width?: number;
  height?: number;
};

const PRESETS: ImageFxPreset[] = [
  "none",
  "grayscale",
  "sepia",
  "vintage",
  "polaroid",
];

export function isFabricImage(obj: FabricObject | null | undefined): obj is FabricImage {
  if (!obj) return false;
  return obj.type === "image" || obj.type === "Image";
}

export function readImageFx(obj: FabricObject): ImageFxState {
  const meta = obj as FxMeta;
  const stored = meta.infinityImageFx ?? {};
  const preset = PRESETS.includes(stored.preset as ImageFxPreset)
    ? (stored.preset as ImageFxPreset)
    : "none";
  return {
    blur: clamp(stored.blur ?? 0, 0, 100),
    vignette: clamp(stored.vignette ?? 0, 0, 100),
    brightness: clamp(stored.brightness ?? 0, -100, 100),
    contrast: clamp(stored.contrast ?? 0, -100, 100),
    saturation: clamp(stored.saturation ?? 0, -100, 100),
    preset,
  };
}

function clamp(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function vignetteMaskDataUrl(
  width: number,
  height: number,
  amount: number,
): string {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const cx = w / 2;
  const cy = h / 2;
  const inner = Math.min(w, h) * 0.28;
  const outer = Math.hypot(cx, cy);
  const edge = Math.round(255 * (1 - amount));
  const gradient = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
  gradient.addColorStop(0, "rgb(255,255,255)");
  gradient.addColorStop(0.55, "rgb(255,255,255)");
  gradient.addColorStop(1, `rgb(${edge},${edge},${edge})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  return canvas.toDataURL("image/png");
}

async function buildFilters(obj: FabricImage, state: ImageFxState) {
  const next: NonNullable<FabricImage["filters"]> = [];

  if (state.preset === "grayscale") next.push(new filters.Grayscale());
  if (state.preset === "sepia") next.push(new filters.Sepia());
  if (state.preset === "vintage") next.push(new filters.Vintage());
  if (state.preset === "polaroid") next.push(new filters.Polaroid());

  if (state.brightness !== 0) {
    next.push(new filters.Brightness({ brightness: state.brightness / 100 }));
  }
  if (state.contrast !== 0) {
    next.push(new filters.Contrast({ contrast: state.contrast / 100 }));
  }
  if (state.saturation !== 0) {
    next.push(new filters.Saturation({ saturation: state.saturation / 100 }));
  }
  if (state.blur > 0) {
    next.push(new filters.Blur({ blur: state.blur / 100 }));
  }

  if (state.vignette > 0 && typeof document !== "undefined") {
    const maskUrl = vignetteMaskDataUrl(
      obj.width ?? 1,
      obj.height ?? 1,
      state.vignette / 100,
    );
    if (maskUrl) {
      const mask = await FabricImage.fromURL(maskUrl, {
        crossOrigin: "anonymous",
      });
      next.push(new filters.BlendImage({ image: mask, mode: "multiply" }));
    }
  }

  return next;
}

/** Apply FX state to an image and persist it on the object. */
export async function applyImageFx(
  obj: FabricImage,
  partial: Partial<ImageFxState>,
): Promise<ImageFxState> {
  const state: ImageFxState = { ...readImageFx(obj), ...partial };
  state.blur = clamp(state.blur, 0, 100);
  state.vignette = clamp(state.vignette, 0, 100);
  state.brightness = clamp(state.brightness, -100, 100);
  state.contrast = clamp(state.contrast, -100, 100);
  state.saturation = clamp(state.saturation, -100, 100);
  if (!PRESETS.includes(state.preset)) state.preset = "none";

  (obj as FxMeta).infinityImageFx = { ...state };
  obj.filters = await buildFilters(obj, state);
  obj.applyFilters();
  return state;
}

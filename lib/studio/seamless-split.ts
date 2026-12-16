import type { FabricCanvasJSON } from "@/lib/types";

export type SeamlessLayout = "panorama" | "collage";

export type SeamlessSlice = {
  /** Left edge of this slice in source image pixels. */
  sx: number;
  sy: number;
  sw: number;
  sh: number;
};

/** Region of the source image that will be cut into slides. */
export type SeamlessCropFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function unionSliceFrame(slices: SeamlessSlice[]): SeamlessCropFrame {
  const x = Math.min(...slices.map((s) => s.sx));
  const y = Math.min(...slices.map((s) => s.sy));
  const right = Math.max(...slices.map((s) => s.sx + s.sw));
  const bottom = Math.max(...slices.map((s) => s.sy + s.sh));
  return {
    x,
    y,
    width: Math.max(1, right - x),
    height: Math.max(1, bottom - y),
  };
}

export function clampCropFrame(
  frame: SeamlessCropFrame,
  imageWidth: number,
  imageHeight: number,
): SeamlessCropFrame {
  const width = Math.min(Math.max(1, frame.width), imageWidth);
  const height = Math.min(Math.max(1, frame.height), imageHeight);
  const x = Math.min(Math.max(0, frame.x), Math.max(0, imageWidth - width));
  const y = Math.min(Math.max(0, frame.y), Math.max(0, imageHeight - height));
  return { x, y, width, height };
}

/** Default crop window for the current layout (centered max fit). */
export function defaultCropFrame(
  imageWidth: number,
  imageHeight: number,
  slideCount: number,
  slideSize: { width: number; height: number },
  axis: "horizontal" | "vertical",
  layout: SeamlessLayout,
): SeamlessCropFrame {
  const slices =
    layout === "collage"
      ? planCollageSlices(imageWidth, imageHeight, slideCount, slideSize)
      : planSeamlessSlices(
          imageWidth,
          imageHeight,
          slideCount,
          slideSize,
          axis,
        );
  return clampCropFrame(unionSliceFrame(slices), imageWidth, imageHeight);
}

/**
 * Divide a user-placed crop frame into equal slide blocks.
 * Collage uses a grid; panorama uses a strip along `axis`.
 */
export function slicesFromCropFrame(
  frame: SeamlessCropFrame,
  slideCount: number,
  axis: "horizontal" | "vertical",
  layout: SeamlessLayout,
  slideSize: { width: number; height: number },
): SeamlessSlice[] {
  const n = Math.min(10, Math.max(2, Math.round(slideCount)));
  const slideAspect = slideSize.width / Math.max(1, slideSize.height);

  if (layout === "collage") {
    const { cols, rows } = planCollageGrid(n);
    const cellW = frame.width / cols;
    const cellH = frame.height / rows;
    return Array.from({ length: n }, (_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = frame.x + (col + 0.5) * cellW;
      const cy = frame.y + (row + 0.5) * cellH;
      let sw: number;
      let sh: number;
      if (cellW / Math.max(1, cellH) > slideAspect) {
        sh = cellH;
        sw = sh * slideAspect;
      } else {
        sw = cellW;
        sh = sw / slideAspect;
      }
      sw = Math.min(sw, cellW);
      sh = Math.min(sh, cellH);
      return {
        sx: Math.min(Math.max(frame.x + col * cellW, cx - sw / 2), frame.x + (col + 1) * cellW - sw),
        sy: Math.min(Math.max(frame.y + row * cellH, cy - sh / 2), frame.y + (row + 1) * cellH - sh),
        sw,
        sh,
      };
    });
  }

  if (axis === "horizontal") {
    const sw = frame.width / n;
    return Array.from({ length: n }, (_, i) => ({
      sx: frame.x + i * sw,
      sy: frame.y,
      sw,
      sh: frame.height,
    }));
  }

  const sh = frame.height / n;
  return Array.from({ length: n }, (_, i) => ({
    sx: frame.x,
    sy: frame.y + i * sh,
    sw: frame.width,
    sh,
  }));
}

/**
 * Build a crop frame from the max-fit base: `zoom` > 1 tightens the crop,
 * `panX`/`panY` shift it in source pixels (then clamped).
 */
export function cropFrameFromView(
  base: SeamlessCropFrame,
  zoom: number,
  panX: number,
  panY: number,
  imageWidth: number,
  imageHeight: number,
): SeamlessCropFrame {
  const z = Math.min(4, Math.max(1, zoom));
  const width = base.width / z;
  const height = base.height / z;
  const x = base.x + (base.width - width) / 2 + panX;
  const y = base.y + (base.height - height) / 2 + panY;
  return clampCropFrame({ x, y, width, height }, imageWidth, imageHeight);
}

/** Prefer a near-square grid; fall back to ceil(sqrt) packing. */
export function planCollageGrid(slideCount: number): {
  cols: number;
  rows: number;
} {
  const n = Math.min(10, Math.max(2, Math.round(slideCount)));
  let best = { cols: n, rows: 1 };
  let bestScore = Number.POSITIVE_INFINITY;
  for (let rows = 1; rows <= n; rows++) {
    if (n % rows !== 0) continue;
    const cols = n / rows;
    const score = Math.abs(cols - rows) + (cols > rows * 3 ? cols - rows : 0);
    if (score < bestScore) {
      bestScore = score;
      best = { cols, rows };
    }
  }
  if (bestScore < Number.POSITIVE_INFINITY) return best;
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  return { cols, rows };
}

/**
 * Collage: tile the source into a grid and cover-crop each cell into a slide.
 * Swipes are independent panels, not one continuous panorama.
 */
export function planCollageSlices(
  imageWidth: number,
  imageHeight: number,
  slideCount: number,
  slideSize: { width: number; height: number },
): SeamlessSlice[] {
  const n = Math.min(10, Math.max(2, Math.round(slideCount)));
  const { cols, rows } = planCollageGrid(n);
  const slideAspect = slideSize.width / Math.max(1, slideSize.height);
  const cellW = imageWidth / cols;
  const cellH = imageHeight / rows;

  return Array.from({ length: n }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = (col + 0.5) * cellW;
    const cy = (row + 0.5) * cellH;
    // Cover-crop each cell into the slide aspect.
    let sw: number;
    let sh: number;
    if (cellW / cellH > slideAspect) {
      sh = cellH;
      sw = sh * slideAspect;
    } else {
      sw = cellW;
      sh = sw / slideAspect;
    }
    sw = Math.min(sw, imageWidth);
    sh = Math.min(sh, imageHeight);
    const sx = Math.min(Math.max(0, cx - sw / 2), imageWidth - sw);
    const sy = Math.min(Math.max(0, cy - sh / 2), imageHeight - sh);
    return { sx, sy, sw, sh };
  });
}

/** Split a wide (or tall) image into N equal carousel slices. */
export function planSeamlessSlices(
  imageWidth: number,
  imageHeight: number,
  slideCount: number,
  slideSize: { width: number; height: number },
  axis: "horizontal" | "vertical" = "horizontal",
): SeamlessSlice[] {
  const n = Math.min(10, Math.max(2, Math.round(slideCount)));
  const slideAspect = slideSize.width / Math.max(1, slideSize.height);

  if (axis === "horizontal") {
    const sliceH = imageHeight;
    const sliceW = sliceH * slideAspect;
    const totalW = sliceW * n;
    const scale = Math.min(1, imageWidth / Math.max(1, totalW));
    const sw = sliceW * scale;
    const sh = sliceH * scale;
    const usedW = sw * n;
    const x0 = Math.max(0, (imageWidth - usedW) / 2);
    const y0 = Math.max(0, (imageHeight - sh) / 2);
    return Array.from({ length: n }, (_, i) => ({
      sx: x0 + i * sw,
      sy: y0,
      sw,
      sh,
    }));
  }

  const sliceW = imageWidth;
  const sliceH = sliceW / slideAspect;
  const totalH = sliceH * n;
  const scale = Math.min(1, imageHeight / Math.max(1, totalH));
  const sw = sliceW * scale;
  const sh = sliceH * scale;
  const usedH = sh * n;
  const x0 = Math.max(0, (imageWidth - sw) / 2);
  const y0 = Math.max(0, (imageHeight - usedH) / 2);
  return Array.from({ length: n }, (_, i) => ({
    sx: x0,
    sy: y0 + i * sh,
    sw,
    sh,
  }));
}

export async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't load image"));
    img.src = src;
  });
}

/**
 * Cap long edge so multi-slide save stays under the server-action body limit
 * while still beating the old 1080 preset when the photo has more detail.
 */
const SLICE_MAX_EDGE = 2048;

const MIN_SEAMLESS_SLIDES = 2;
const MAX_SEAMLESS_SLIDES = 10;

function planSlicesForCount(
  imageWidth: number,
  imageHeight: number,
  slideCount: number,
  slideSize: { width: number; height: number },
  axis: "horizontal" | "vertical",
  layout: SeamlessLayout,
  frame?: SeamlessCropFrame | null,
): SeamlessSlice[] {
  if (frame) {
    return slicesFromCropFrame(frame, slideCount, axis, layout, slideSize);
  }
  if (layout === "collage") {
    return planCollageSlices(imageWidth, imageHeight, slideCount, slideSize);
  }
  return planSeamlessSlices(
    imageWidth,
    imageHeight,
    slideCount,
    slideSize,
    axis,
  );
}

/** True when every crop has enough source pixels to fill `target` 1:1 (no upscale). */
export function slicesMeetTarget(
  slices: SeamlessSlice[],
  target: { width: number; height: number },
): boolean {
  if (!slices.length) return false;
  const tw = Math.max(1, target.width);
  const th = Math.max(1, target.height);
  return slices.every((slice) => slice.sw + 0.5 >= tw && slice.sh + 0.5 >= th);
}

export type SeamlessQualityPlan = {
  /** Highest slide count that fills the target without upscaling. */
  maxWithoutUpscale: number;
  /** Whether at least 2 slides can meet the target size. */
  canMeetTarget: boolean;
  /** Default slider value. */
  recommended: number;
  /** Slider upper bound (quality-safe when `canMeetTarget`). */
  sliderMax: number;
};

/**
 * How many slides we can cut without enlarging source pixels to `target`
 * (e.g. CANVAS_RATIOS size). Used to auto-suggest a safe split.
 */
export function recommendSeamlessSlideCount(
  imageWidth: number,
  imageHeight: number,
  target: { width: number; height: number },
  axis: "horizontal" | "vertical" = "horizontal",
  layout: SeamlessLayout = "panorama",
  frame?: SeamlessCropFrame | null,
  limits?: { min?: number; max?: number },
): SeamlessQualityPlan {
  const min = Math.max(
    MIN_SEAMLESS_SLIDES,
    Math.round(limits?.min ?? MIN_SEAMLESS_SLIDES),
  );
  const max = Math.min(
    MAX_SEAMLESS_SLIDES,
    Math.round(limits?.max ?? MAX_SEAMLESS_SLIDES),
  );
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);

  let maxWithoutUpscale = lo;
  let canMeetTarget = false;

  for (let n = hi; n >= lo; n--) {
    const slices = planSlicesForCount(
      imageWidth,
      imageHeight,
      n,
      target,
      axis,
      layout,
      frame,
    );
    if (!slicesMeetTarget(slices, target)) continue;
    maxWithoutUpscale = n;
    canMeetTarget = true;
    break;
  }

  if (!canMeetTarget) {
    return {
      maxWithoutUpscale: lo,
      canMeetTarget: false,
      recommended: lo,
      sliderMax: hi,
    };
  }

  return {
    maxWithoutUpscale,
    canMeetTarget: true,
    recommended: maxWithoutUpscale,
    sliderMax: maxWithoutUpscale,
  };
}

export function fitSlicePixelSize(
  width: number,
  height: number,
  maxEdge = SLICE_MAX_EDGE,
): { width: number; height: number } {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const scale = Math.min(1, maxEdge / w, maxEdge / h);
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

export type SeamlessSliceResult = {
  dataUrls: string[];
  /** Pixel size of each exported tile (source crop, not studio ratio presets). */
  width: number;
  height: number;
};

/**
 * Cut the photo into JPEG tiles at the crop’s native resolution (1:1 pixels),
 * so quality is not crushed down to CANVAS_RATIOS (e.g. 1080).
 */
export async function sliceImageToDataUrls(
  src: string,
  slideCount: number,
  slideSize: { width: number; height: number },
  axis: "horizontal" | "vertical" = "horizontal",
  layout: SeamlessLayout = "panorama",
  frame?: SeamlessCropFrame | null,
): Promise<SeamlessSliceResult> {
  const img = await loadImageElement(src);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const slices = frame
    ? slicesFromCropFrame(frame, slideCount, axis, layout, slideSize)
    : layout === "collage"
      ? planCollageSlices(width, height, slideCount, slideSize)
      : planSeamlessSlices(width, height, slideCount, slideSize, axis);
  if (!slices.length) {
    throw new Error("Need at least one slice");
  }
  const first = slices[0]!;
  const out = fitSlicePixelSize(first.sw, first.sh);
  const canvas = document.createElement("canvas");
  canvas.width = out.width;
  canvas.height = out.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const dataUrls = slices.map((slice) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      img,
      slice.sx,
      slice.sy,
      slice.sw,
      slice.sh,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return canvas.toDataURL("image/jpeg", 0.92);
  });
  return { dataUrls, width: out.width, height: out.height };
}

/** Build minimal Fabric slides that fill each frame with a seamless slice. */
export function seamlessSlidesFromDataUrls(
  dataUrls: string[],
  size: { width: number; height: number },
  /** Intrinsic size of each JPEG when it differs from the canvas (scale to fill). */
  sourceSize?: { width: number; height: number },
): FabricCanvasJSON[] {
  const iw = Math.max(1, sourceSize?.width ?? size.width);
  const ih = Math.max(1, sourceSize?.height ?? size.height);
  const scaleX = size.width / iw;
  const scaleY = size.height / ih;
  return dataUrls.map((src) => ({
    version: "6.0.0",
    objects: [
      {
        type: "image",
        version: "6.0.0",
        originX: "left",
        originY: "top",
        left: 0,
        top: 0,
        width: iw,
        height: ih,
        scaleX,
        scaleY,
        angle: 0,
        opacity: 1,
        src,
        crossOrigin: "anonymous",
        cropX: 0,
        cropY: 0,
        selectable: true,
        evented: true,
        visible: true,
      },
    ],
    background: "#000000",
  }));
}

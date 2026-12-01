import type { FrameKind } from "@/lib/canvas/frames";

/** Snapshot pixels per CSS pixel. 3× keeps the bezel sharp when the frame is scaled on the slide. */
export const MOCKUP_SCALE = 3;

/** Screen hole as fractions of the authored frame (0–1). */
export type DeviceInsets = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

/**
 * How to add a device:
 * 1. Drop the frame WebP in `public/mockups` (transparent outside + transparent screen hole).
 * 2. Add the kind to `FRAME_KINDS` / picker.
 * 3. Run `node scripts/measure-mockup-screens.mjs` and paste `insets` +
 *    `screenRadius = round(radiusFracOfWidth * width)` here.
 * 4. Phones/watch → large radius; MacBooks → ~3–5; iMac/displays → 0 (sharp).
 */
export interface DeviceSpec {
  /** Authored CSS size of the frame on the canvas (before MOCKUP_SCALE). */
  width: number;
  height: number;
  /** Alpha hole of the screen, measured from the frame asset. */
  insets: DeviceInsets;
  /**
   * Screen glass corner radius in CSS px at `width`×`height`.
   * 0 = sharp corners (iMac, Pro Display). MacBooks are nearly sharp (~3–5).
   */
  screenRadius: number;
  frameUrl: string;
}

interface ScreenBox {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
}

function screenBox(width: number, height: number, insets: DeviceInsets, radius: number): ScreenBox {
  const left = Math.round(width * insets.left);
  const top = Math.round(height * insets.top);
  const right = Math.round(width * insets.right);
  const bottom = Math.round(height * insets.bottom);
  return {
    x: left,
    y: top,
    w: Math.max(8, width - left - right),
    h: Math.max(8, height - top - bottom),
    radius: Math.max(0, Math.round(radius)),
  };
}

function device(
  width: number,
  height: number,
  insets: DeviceInsets,
  screenRadius: number,
  frameUrl: string,
): DeviceSpec {
  return { width, height, insets, screenRadius, frameUrl };
}

/**
 * Insets + radii measured from each mockup WebP (`scripts/measure-mockup-screens.mjs`).
 * screenRadius = round(radiusFracOfWidth * authoredWidth).
 */
const DEVICE_CONFIGS: Record<FrameKind, DeviceSpec> = {
  iphone18pro: device(
    320,
    650,
    { left: 0.0548, top: 0.0256, right: 0.0548, bottom: 0.0256 },
    43,
    "/mockups/iphone_18_pro__burgundy_portrait.webp",
  ),
  iphone18promax: device(
    330,
    670,
    { left: 0.0524, top: 0.0222, right: 0.0524, bottom: 0.0222 },
    41,
    "/mockups/iphone_18_pro_max__burgundy_portrait.webp",
  ),
  iphoneDuoClose: device(
    320,
    650,
    { left: 0.0571, top: 0.0376, right: 0.0571, bottom: 0.0376 },
    2,
    "/mockups/iphone_duo_closed__star_white_portrait.webp",
  ),
  iphoneDuoOpen: device(
    650,
    400,
    { left: 0.0405, top: 0.0557, right: 0.0405, bottom: 0.0557 },
    29,
    "/mockups/iphone_duo_open__star_white_landscape.webp",
  ),
  iphone17pro: device(
    320,
    650,
    { left: 0.0548, top: 0.0256, right: 0.0548, bottom: 0.0256 },
    43,
    "/mockups/iphone_17_pro__deep_blue_portrait.webp",
  ),
  iphone17promax: device(
    330,
    670,
    { left: 0.0524, top: 0.0222, right: 0.0524, bottom: 0.0222 },
    42,
    "/mockups/iphone_17_pro_max__deep_blue_portrait.webp",
  ),
  iphoneAir: device(
    320,
    650,
    { left: 0.0452, top: 0.0251, right: 0.0452, bottom: 0.0251 },
    42,
    "/mockups/iphone_air__cloud_white_portrait.webp",
  ),
  iphone17: device(
    320,
    650,
    { left: 0.0548, top: 0.0256, right: 0.0548, bottom: 0.0256 },
    43,
    "/mockups/iphone_17__black_portrait.webp",
  ),
  iphone16pro: device(
    320,
    650,
    { left: 0.0548, top: 0.0256, right: 0.0548, bottom: 0.0256 },
    43,
    "/mockups/iphone_16_pro__natural_titanium_portrait.webp",
  ),
  iphone16promax: device(
    330,
    670,
    { left: 0.0524, top: 0.0222, right: 0.0524, bottom: 0.0222 },
    41,
    "/mockups/iphone_16_pro_max__natural_titanium_portrait.webp",
  ),
  iphone16: device(
    320,
    650,
    { left: 0.0667, top: 0.0331, right: 0.0667, bottom: 0.0331 },
    38,
    "/mockups/iphone_16__pink_portrait.webp",
  ),
  iphone15pro: device(
    320,
    650,
    { left: 0.0857, top: 0.0435, right: 0.0857, bottom: 0.0435 },
    36,
    "/mockups/iphone_15_pro__natural_titanium_portrait.webp",
  ),
  iphone15promax: device(
    330,
    670,
    { left: 0.0405, top: 0.0173, right: 0.0405, bottom: 0.0173 },
    39,
    "/mockups/iphone_15_pro_max__natural_titanium_portrait.webp",
  ),
  iphone15: device(
    320,
    650,
    { left: 0.0857, top: 0.0435, right: 0.0857, bottom: 0.0435 },
    36,
    "/mockups/iphone_15__blue_portrait.webp",
  ),
  iphone13: device(
    320,
    650,
    { left: 0.0833, top: 0.0321, right: 0.0833, bottom: 0.0321 },
    30,
    "/mockups/iphone_13__starnight_portrait.webp",
  ),
  iphone13pro: device(
    320,
    650,
    { left: 0.0548, top: 0.0236, right: 0.0524, bottom: 0.0236 },
    32,
    "/mockups/iphone_13_pro__blue_portrait.webp",
  ),
  android: device(
    320,
    650,
    { left: 0.0571, top: 0.028, right: 0.0571, bottom: 0.028 },
    13,
    "/mockups/pixel_7__hazel_portrait.webp",
  ),
  ipadA16: device(
    650,
    480,
    { left: 0.0738, top: 0.1, right: 0.0738, bottom: 0.1 },
    6,
    "/mockups/ipad_a16__blue_landscape.webp",
  ),
  ipadPro13M4: device(
    680,
    480,
    { left: 0.0429, top: 0.0528, right: 0.0429, bottom: 0.0528 },
    6,
    "/mockups/ipad_pro_13_m4__silver_landscape.webp",
  ),
  ipadPro12: device(
    680,
    500,
    { left: 0.0357, top: 0.0466, right: 0.0333, bottom: 0.0435 },
    3,
    "/mockups/ipad_pro_12.9__gray_landscape.webp",
  ),
  ipadAir: device(
    650,
    480,
    { left: 0.0452, top: 0.0627, right: 0.0429, bottom: 0.0594 },
    5,
    "/mockups/ipad_air__gray_landscape.webp",
  ),
  ipadMini: device(
    450,
    600,
    { left: 0.069, top: 0.05, right: 0.0714, bottom: 0.0484 },
    11,
    "/mockups/ipad_mini__starlight_portrait.webp",
  ),
  macbookAir13M5: device(
    700,
    460,
    { left: 0.1238, top: 0.13, right: 0.1238, bottom: 0.13 },
    3,
    "/mockups/macbook_air_13_m5__sky_blue_landscape.webp",
  ),
  macbookAir15M5: device(
    750,
    480,
    { left: 0.0929, top: 0.0952, right: 0.0952, bottom: 0.0952 },
    5,
    "/mockups/macbook_air_15_m5__sky_blue_landscape.webp",
  ),
  macbookneo: device(
    700,
    460,
    { left: 0.1262, top: 0.1423, right: 0.1262, bottom: 0.1423 },
    5,
    "/mockups/macbook_neo__citrus_landscape.webp",
  ),
  macbookair13gen4: device(
    700,
    460,
    { left: 0.1024, top: 0.1058, right: 0.1024, bottom: 0.1058 },
    3,
    "/mockups/macbook_air_13_gen_4__midnight_landscape.webp",
  ),
  imac24: device(
    750,
    520,
    { left: 0.0405, top: 0.0475, right: 0.0405, bottom: 0.3492 },
    0,
    "/mockups/imac_24__silver_landscape.webp",
  ),
  proDisplayXDR: device(
    750,
    480,
    { left: 0.0238, top: 0.0315, right: 0.0238, bottom: 0.2587 },
    0,
    "/mockups/pro_display_xdr__silver_landscape.webp",
  ),
  studioDisplayXDR: device(
    750,
    480,
    { left: 0.0214, top: 0.0279, right: 0.0214, bottom: 0.2724 },
    0,
    "/mockups/studio_display__silver_landscape.webp",
  ),
  appleWatchSeries10: device(
    280,
    350,
    { left: 0.1262, top: 0.2153, right: 0.1262, bottom: 0.2153 },
    51,
    "/mockups/apple_watch_10_42mm_aluminum_sport_band__black_portrait.webp",
  ),
};

function resolveConfig(kind: FrameKind): DeviceSpec {
  return DEVICE_CONFIGS[kind] ?? DEVICE_CONFIGS.iphone18pro;
}

function resolveScreenBox(kind: FrameKind): ScreenBox {
  const config = resolveConfig(kind);
  return screenBox(config.width, config.height, config.insets, config.screenRadius);
}

/** Logical screen size shown in the frames picker (approx CSS points). */
export function getDeviceScreenSize(kind: FrameKind): { width: number; height: number } {
  const box = resolveScreenBox(kind);
  const key = kind.toLowerCase();
  const scale = key.includes("ipad")
    ? 2.6
    : key.includes("mac") || key.includes("imac") || key.includes("display")
      ? 3.2
      : key.includes("watch")
        ? 1.4
        : 1.44;
  return {
    width: Math.round(box.w * scale),
    height: Math.round(box.h * scale),
  };
}

function loadImage(src: string) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  return image.decode().then(() => image);
}

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  if (r < 0.5) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Draws the device frame onto a canvas at MOCKUP_SCALE.
 * Screen is clipped to a rounded rect matching that device's glass
 * (large on phones, near-zero on MacBooks, 0 on iMac/displays), then
 * the frame PNG is drawn on top so the bezel covers any 1px AA fringe.
 */
export async function renderDeviceMockup(kind: FrameKind, screen?: string) {
  const config = resolveConfig(kind);
  const box = screenBox(config.width, config.height, config.insets, config.screenRadius);
  const frame = await loadImage(config.frameUrl);
  const width = Math.max(1, Math.round(config.width * MOCKUP_SCALE));
  const height = Math.max(1, Math.round(config.height * MOCKUP_SCALE));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn't open a mockup frame");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // 1 CSS px under the bezel, radius grows with the box so corners stay concentric.
  const bleed = MOCKUP_SCALE;
  const sx = box.x * MOCKUP_SCALE - bleed;
  const sy = box.y * MOCKUP_SCALE - bleed;
  const sw = box.w * MOCKUP_SCALE + bleed * 2;
  const sh = box.h * MOCKUP_SCALE + bleed * 2;
  const sr = box.radius * MOCKUP_SCALE + (box.radius > 0 ? bleed : 0);

  ctx.save();
  traceRoundRect(ctx, sx, sy, sw, sh, sr);
  ctx.clip();

  if (screen) {
    try {
      const shot = await loadImage(screen);
      const cover = Math.max(sw / shot.naturalWidth, sh / shot.naturalHeight);
      const dw = shot.naturalWidth * cover;
      const dh = shot.naturalHeight * cover;
      ctx.drawImage(shot, sx + (sw - dw) / 2, sy + (sh - dh) / 2, dw, dh);
    } catch {
      ctx.fillStyle = "#e4e4e7";
      ctx.fillRect(sx, sy, sw, sh);
    }
  } else {
    ctx.fillStyle = "#e4e4e7";
    ctx.fillRect(sx, sy, sw, sh);
  }
  ctx.restore();

  ctx.drawImage(frame, 0, 0, width, height);
  return canvas.toDataURL("image/png");
}

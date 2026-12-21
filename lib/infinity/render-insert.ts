function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = src;
  });
}

export type ScreenHole = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};

function sourceSize(image: CanvasImageSource): { width: number; height: number } {
  if (image instanceof HTMLImageElement) {
    return {
      width: image.naturalWidth || image.width,
      height: image.naturalHeight || image.height,
    };
  }
  if (image instanceof HTMLCanvasElement || image instanceof OffscreenCanvas) {
    return { width: image.width, height: image.height };
  }
  if (typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) {
    return { width: image.width, height: image.height };
  }
  return { width: 0, height: 0 };
}

function holeRadius(
  data: Uint8ClampedArray,
  width: number,
  hole: { x: number; y: number; width: number; height: number },
) {
  const y = hole.y;
  let radius = 0;
  for (let x = hole.x; x < hole.x + hole.width; x += 1) {
    const alpha = data[(y * width + x) * 4 + 3] ?? 255;
    if (alpha <= 20) {
      radius = x - hole.x;
      break;
    }
  }
  if (radius > 0) return radius;
  return Math.round(Math.min(hole.width, hole.height) * 0.14);
}

const holeCache = new WeakMap<CanvasImageSource, ScreenHole | null>();

/** Transparent screen cut-out inside a device mockup PNG. */
export function readMockupScreenHole(
  image: CanvasImageSource,
): ScreenHole | null {
  if (holeCache.has(image)) return holeCache.get(image) ?? null;
  const hole = measureMockupScreenHole(image);
  holeCache.set(image, hole);
  return hole;
}

function measureMockupScreenHole(
  image: CanvasImageSource,
): ScreenHole | null {
  const { width, height } = sourceSize(image);
  if (width < 4 || height < 4) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  try {
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, width, height);
    const { data } = pixels;
    const cx = Math.floor(width / 2);
    const cy = Math.floor(height / 2);
    const start = (cy * width + cx) * 4;
    if ((data[start + 3] ?? 255) > 20) return null;

    const seen = new Uint8Array(width * height);
    const stack = [cx, cy];
    let minX = cx;
    let minY = cy;
    let maxX = cx;
    let maxY = cy;
    let touchesEdge = false;
    while (stack.length) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const index = y * width + x;
      if (seen[index]) continue;
      seen[index] = 1;
      if ((data[index * 4 + 3] ?? 255) > 20) continue;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        touchesEdge = true;
      }
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    if (touchesEdge) return null;
    const hole = {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    };
    return { ...hole, radius: holeRadius(data, width, hole) };
  } catch {
    return null;
  }
}

function screenHole(image: HTMLImageElement): ScreenHole | null {
  return readMockupScreenHole(image);
}

export async function composeMockup(
  deviceSrc: string,
  screenshotSrc?: string,
): Promise<string> {
  const device = await loadImage(deviceSrc);
  const canvas = document.createElement("canvas");
  canvas.width = device.naturalWidth;
  canvas.height = device.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");

  if (screenshotSrc) {
    const hole = screenHole(device);
    if (hole) {
      const shot = await loadImage(screenshotSrc);
      const scale = Math.max(hole.width / shot.naturalWidth, hole.height / shot.naturalHeight);
      const dw = shot.naturalWidth * scale;
      const dh = shot.naturalHeight * scale;
      ctx.save();
      ctx.beginPath();
      const radius = hole.radius || Math.min(hole.width, hole.height) * 0.14;
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(hole.x, hole.y, hole.width, hole.height, radius);
      } else {
        ctx.rect(hole.x, hole.y, hole.width, hole.height);
      }
      ctx.clip();
      ctx.drawImage(
        shot,
        hole.x + (hole.width - dw) / 2,
        hole.y + (hole.height - dh) / 2,
        dw,
        dh,
      );
      ctx.restore();
    }
  }

  ctx.drawImage(device, 0, 0);
  return canvas.toDataURL("image/png");
}

export interface CropArea {
  /** Top-left of the crop in the image's own pixels (exact when rotation is 0). */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Degrees clockwise the image is turned under the crop, quarter turns included. */
  rotation: number;
  /** The crop's centre in the image's own pixels, before rotation. */
  centerX: number;
  centerY: number;
}

const DEG = Math.PI / 180;

/** Draws the cropped picture into a Blob, at the image's own resolution (or capped by maxSize on the longer side). */
export async function cropImage(source: string | HTMLImageElement, area: CropArea, options: { type?: string; quality?: number; maxSize?: number } = {}): Promise<Blob> {
  const img =
    typeof source === "string"
      ? await new Promise<HTMLImageElement>((resolve, reject) => {
          const i = new Image();
          i.crossOrigin = "anonymous";
          i.onload = () => resolve(i);
          i.onerror = reject;
          i.src = source;
        })
      : source;
  const k = options.maxSize ? Math.min(1, options.maxSize / Math.max(area.width, area.height)) : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(area.width * k));
  canvas.height = Math.max(1, Math.round(area.height * k));
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(k, k);
  ctx.rotate(area.rotation * DEG);
  ctx.drawImage(img, -area.centerX, -area.centerY);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The crop couldn’t be encoded."))), options.type ?? "image/jpeg", options.quality ?? 0.92));
}

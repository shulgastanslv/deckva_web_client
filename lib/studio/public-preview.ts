import { PUBLIC_PREVIEW_MAX_CHARS } from "@/lib/studio/public-feed";

const MAX_EDGE = 720;
const JPEG_QUALITY = 0.74;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("preview"));
    img.src = src;
  });
}

/** Shrink a canvas/asset snapshot so the public feed stays light. */
export async function shrinkPublicPreview(dataUrl: string): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  const img = await loadImage(dataUrl);
  const srcW = Math.max(1, img.naturalWidth || img.width);
  const srcH = Math.max(1, img.naturalHeight || img.height);
  const scale = Math.min(1, MAX_EDGE / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { dataUrl, width: srcW, height: srcH };
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  let next = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  if (next.length > PUBLIC_PREVIEW_MAX_CHARS) {
    next = canvas.toDataURL("image/jpeg", 0.55);
  }
  return { dataUrl: next, width, height };
}

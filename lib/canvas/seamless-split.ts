import type { FabricCanvasJSON } from "@/lib/types";

export type SeamlessSlice = {
  /** Left edge of this slice in source image pixels. */
  sx: number;
  sy: number;
  sw: number;
  sh: number;
};

/** Split a wide (or tall) image into N equal carousel slices. */
export function planSeamlessSlices(
  imageWidth: number,
  imageHeight: number,
  slideCount: number,
  slideSize: { width: number; height: number },
  axis: "horizontal" | "vertical" = "horizontal",
): SeamlessSlice[] {
  const n = Math.min(20, Math.max(2, Math.round(slideCount)));
  const slideAspect = slideSize.width / Math.max(1, slideSize.height);

  if (axis === "horizontal") {
    const sliceH = imageHeight;
    const sliceW = sliceH * slideAspect;
    const totalW = sliceW * n;
    const scale = Math.min(1, imageWidth / Math.max(1, totalW));
    const sw = (sliceW * scale);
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

export async function sliceImageToDataUrls(
  src: string,
  slideCount: number,
  slideSize: { width: number; height: number },
  axis: "horizontal" | "vertical" = "horizontal",
): Promise<string[]> {
  const img = await loadImageElement(src);
  const slices = planSeamlessSlices(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    slideCount,
    slideSize,
    axis,
  );
  const canvas = document.createElement("canvas");
  canvas.width = slideSize.width;
  canvas.height = slideSize.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  return slices.map((slice) => {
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
}

/** Build minimal Fabric slides that fill each frame with a seamless slice. */
export function seamlessSlidesFromDataUrls(
  dataUrls: string[],
  size: { width: number; height: number },
): FabricCanvasJSON[] {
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
        width: size.width,
        height: size.height,
        scaleX: 1,
        scaleY: 1,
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

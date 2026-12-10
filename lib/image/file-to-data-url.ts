/** Text and other non-image attachments. */
export const ATTACH_MAX_BYTES = 10 * 1024 * 1024;
/** Phone camera rolls are often larger than 10 MB; images are compressed before send. */
export const IMAGE_ATTACH_MAX_BYTES = 25 * 1024 * 1024;

const IMAGE_NAME = /\.(png|jpe?g|gif|webp|heic|heif|avif|bmp)$/i;

export function fileIsImage(file: File) {
  // Mobile galleries often leave `type` empty / octet-stream — also trust the filename.
  return file.type.startsWith("image/") || IMAGE_NAME.test(file.name);
}

const SEND_MAX_EDGE = 1600;
const SEND_QUALITY = 0.82;
/** Stay under the proxy body limit once several photos travel together. */
const SEND_MAX_CHARS = 1_200_000;

/**
 * Resize and re-encode a photo for generation. SVG and GIF stay as-is.
 * A second, smaller pass runs when the first result is still heavy.
 */
export async function compressImageDataUrl(
  src: string,
  options?: { maxEdge?: number; quality?: number },
): Promise<string> {
  if (
    !src.startsWith("data:image/") ||
    src.startsWith("data:image/svg") ||
    src.startsWith("data:image/gif")
  ) {
    return src;
  }

  const maxEdge = options?.maxEdge ?? SEND_MAX_EDGE;
  const quality = options?.quality ?? SEND_QUALITY;
  let bitmap: ImageBitmap;
  try {
    const blob = await (await fetch(src)).blob();
    bitmap = await createImageBitmap(blob);
  } catch {
    return src;
  }

  try {
    const type = blobType(src);
    let encoded = encodeBitmap(bitmap, type, maxEdge, quality);
    if (encoded.length > SEND_MAX_CHARS) {
      encoded = encodeBitmap(
        bitmap,
        type,
        Math.round(maxEdge * 0.8),
        Math.max(0.62, quality - 0.14),
      );
    }
    return encoded.length < src.length ? encoded : src;
  } finally {
    bitmap.close();
  }
}

/** Same compression as {@link compressImageDataUrl}, starting from a local file. */
export async function compressImageFile(
  file: File,
  options?: { maxEdge?: number; quality?: number },
): Promise<string> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return readFileAsDataUrl(file);
  }

  const maxEdge = options?.maxEdge ?? SEND_MAX_EDGE;
  const quality = options?.quality ?? SEND_QUALITY;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return readFileAsDataUrl(file);
  }

  try {
    let encoded = encodeBitmap(bitmap, file.type, maxEdge, quality);
    if (encoded.length > SEND_MAX_CHARS) {
      encoded = encodeBitmap(
        bitmap,
        file.type,
        Math.round(maxEdge * 0.8),
        Math.max(0.62, quality - 0.14),
      );
    }
    return encoded;
  } finally {
    bitmap.close();
  }
}

function blobType(src: string): string {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+)/.exec(src);
  return match?.[1] ?? "image/jpeg";
}

function encodeBitmap(
  bitmap: ImageBitmap,
  type: string,
  maxEdge: number,
  quality: number,
): string {
  const scale = Math.min(1, maxEdge / bitmap.width, maxEdge / bitmap.height);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn't compress the image");
  ctx.drawImage(bitmap, 0, 0, width, height);
  const keepAlpha = type === "image/png" || type === "image/webp";
  if (keepAlpha) {
    const webp = canvas.toDataURL("image/webp", quality);
    if (webp.startsWith("data:image/webp")) return webp;
    return canvas.toDataURL("image/png");
  }
  return canvas.toDataURL("image/jpeg", quality);
}

/** Read a local image file as a data URL suitable for Fabric / project save. */
export async function fileToDataUrl(
  file: File,
  options?: {
    maxEdge?: number;
    quality?: number;
  },
): Promise<string> {
  // Canvas work needs headroom: Figma-like crop zooms into the bitmap.
  // Only downscale when the source is truly huge.
  const maxEdge = options?.maxEdge ?? 4096;
  const quality = options?.quality ?? 0.92;

  // SVG stays vector; GIF would lose animation if rasterized.
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return readFileAsDataUrl(file);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return readFileAsDataUrl(file);
  }

  try {
    const needsResize =
      bitmap.width > maxEdge || bitmap.height > maxEdge;

    // Already within budget — keep the original bytes (no JPEG re-encode).
    if (!needsResize) {
      return readFileAsDataUrl(file);
    }

    const scale = Math.min(1, maxEdge / bitmap.width, maxEdge / bitmap.height);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return readFileAsDataUrl(file);

    ctx.drawImage(bitmap, 0, 0, width, height);

    const keepAlpha = file.type === "image/png" || file.type === "image/webp";
    if (keepAlpha) {
      return canvas.toDataURL("image/png");
    }
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    bitmap.close();
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Couldn't read the file"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Couldn't read the file"));
    reader.readAsDataURL(file);
  });
}

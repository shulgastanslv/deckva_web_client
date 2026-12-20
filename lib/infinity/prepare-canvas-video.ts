import { compressVideoToDataUrl } from "@/lib/infinity/compress-video";
import { assertCanvasVideoDuration } from "@/lib/infinity/video-duration";

function needsProxy(src: string): boolean {
  return /^https?:\/\//i.test(src) || src.startsWith("/media/");
}

export function canvasVideoFetchUrl(src: string): string {
  const value = src.trim();
  if (!needsProxy(value)) return value;
  return `/api/studio/media/video?src=${encodeURIComponent(value)}`;
}

async function fetchVideoBlob(src: string): Promise<Blob> {
  const response = await fetch(canvasVideoFetchUrl(src));
  if (!response.ok) throw new Error("video fetch failed");
  return response.blob();
}

/** Download, compress, and return a persistable data URL for the canvas. */
export async function prepareCanvasVideo(src: string): Promise<string> {
  const value = src.trim();
  if (!value) throw new Error("empty video");
  if (value.startsWith("data:video/")) {
    const blob = await fetch(value).then((res) => res.blob());
    const objectUrl = URL.createObjectURL(blob);
    try {
      await assertCanvasVideoDuration(objectUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
    return compressVideoToDataUrl(blob);
  }
  const blob = await fetchVideoBlob(value);
  const objectUrl = URL.createObjectURL(blob);
  try {
    await assertCanvasVideoDuration(objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
  return compressVideoToDataUrl(blob);
}

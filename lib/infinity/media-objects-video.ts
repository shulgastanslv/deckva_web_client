import { FabricImage, type Canvas } from "fabric";

import {
  getMediaElement,
  isMediaObject,
  type MediaMeta,
} from "@/lib/infinity/media-objects-meta";
import { syncAudioPlayerChrome } from "@/lib/infinity/media-objects-audio";

function isVideoEl(el: unknown): el is HTMLVideoElement {
  return (
    typeof HTMLVideoElement !== "undefined" && el instanceof HTMLVideoElement
  );
}

/** Keep video textures + audio player chrome in sync while on canvas. */
export function startVideoRenderLoop(
  canvas: Canvas,
  getActive: () => boolean,
): () => void {
  let raf = 0;
  const tick = () => {
    if (!getActive()) return;
    let needsPaint = false;
    for (const obj of canvas.getObjects()) {
      const meta = obj as MediaMeta;
      if (meta.infinityMediaKind === "video") {
        const img = obj as FabricImage;
        const el = meta.infinityMediaEl ?? img.getElement?.();
        if (isVideoEl(el) && !el.paused && !el.ended) {
          if (obj.objectCaching) obj.objectCaching = false;
          needsPaint = true;
        }
        continue;
      }
      if (meta.infinityMediaKind === "audio") {
        if (syncAudioPlayerChrome(obj)) needsPaint = true;
      }
    }
    if (needsPaint) canvas.requestRenderAll();
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

export async function createVideoFabricImage(
  url: string,
  left: number,
  top: number,
): Promise<FabricImage> {
  const video = document.createElement("video");
  video.src = url;
  if (/^https?:\/\//i.test(url)) {
    video.crossOrigin = "anonymous";
  }
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");

  await new Promise<void>((resolve, reject) => {
    const onReady = () => {
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
      resolve();
    };
    const onError = () => {
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
      reject(new Error("video load failed"));
    };
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("error", onError);
    void video.load();
  });

  const nativeW = Math.max(1, video.videoWidth || 640);
  const nativeH = Math.max(1, video.videoHeight || 360);
  video.width = nativeW;
  video.height = nativeH;

  try {
    await video.play();
  } catch {
    // Autoplay may be blocked; still place the first frame.
  }

  const maxW = 480;
  const scale = Math.min(1, maxW / nativeW);

  const img = new FabricImage(video, {
    left,
    top,
    scaleX: scale,
    scaleY: scale,
    width: nativeW,
    height: nativeH,
    selectable: true,
    objectCaching: false,
  });
  const meta = img as MediaMeta;
  meta.infinityKind = "video";
  meta.infinityMediaSrc = url;
  meta.infinityMediaKind = "video";
  meta.infinityMediaEl = video;
  meta.name = "video";
  void nativeH;
  return img;
}

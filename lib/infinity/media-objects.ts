import { FabricImage, Rect, FabricText, Group, type Canvas, type FabricObject } from "fabric";

export type MediaMeta = FabricObject & {
  infinityKind?: string;
  infinityMediaSrc?: string;
  infinityMediaKind?: "video" | "audio";
  infinityObjectId?: string;
  name?: string;
};

function isVideoEl(el: unknown): el is HTMLVideoElement {
  return typeof HTMLVideoElement !== "undefined" && el instanceof HTMLVideoElement;
}

/** Keep video textures animating while on canvas. */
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
      if (meta.infinityMediaKind !== "video") continue;
      const img = obj as FabricImage;
      if (isVideoEl(img.getElement?.())) needsPaint = true;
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
  video.crossOrigin = "anonymous";
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";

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
  });

  try {
    await video.play();
  } catch {
    // Autoplay may be blocked; still place the first frame.
  }

  const nativeW = Math.max(1, video.videoWidth || 640);
  const nativeH = Math.max(1, video.videoHeight || 360);
  const maxW = 480;
  const scale = Math.min(1, maxW / nativeW);

  const img = new FabricImage(video, {
    left,
    top,
    scaleX: scale,
    scaleY: scale,
    selectable: true,
    objectCaching: false,
  });
  const meta = img as MediaMeta;
  meta.infinityKind = "video";
  meta.infinityMediaSrc = url;
  meta.infinityMediaKind = "video";
  meta.name = "video";
  void nativeH;
  return img;
}

export async function createAudioFabricObject(
  url: string,
  left: number,
  top: number,
  label = "Audio",
): Promise<Group> {
  const w = 280;
  const h = 72;
  const bg = new Rect({
    width: w,
    height: h,
    rx: 8,
    ry: 8,
    fill: "#171717",
    stroke: "#404040",
    strokeWidth: 1,
  });
  const title = new FabricText(label.slice(0, 36), {
    left: 52,
    top: 26,
    fontSize: 15,
    fontFamily: "Inter, sans-serif",
    fill: "#fafafa",
    fontWeight: 500,
  });
  const glyph = new FabricText("♪", {
    left: 16,
    top: 18,
    fontSize: 28,
    fill: "#a3a3a3",
  });
  const group = new Group([bg, glyph, title], {
    left,
    top,
    selectable: true,
  });
  const meta = group as unknown as MediaMeta;
  meta.infinityKind = "audio";
  meta.infinityMediaSrc = url;
  meta.infinityMediaKind = "audio";
  meta.name = label.slice(0, 48) || "audio";
  return group;
}

/** After loadFromJSON, re-bind video elements from infinityMediaSrc. */
export async function hydrateMediaObjects(canvas: Canvas): Promise<void> {
  const objects = [...canvas.getObjects()];
  for (const obj of objects) {
    const meta = obj as MediaMeta;
    if (meta.infinityMediaKind !== "video") continue;
    const src =
      typeof meta.infinityMediaSrc === "string" ? meta.infinityMediaSrc.trim() : "";
    if (!src) continue;
    const left = obj.left ?? 0;
    const top = obj.top ?? 0;
    const displayW = Math.max(1, (obj.width ?? 1) * (obj.scaleX ?? 1));
    const index = canvas.getObjects().indexOf(obj);
    try {
      const next = await createVideoFabricImage(src, left, top);
      const nativeW = Math.max(1, next.width ?? 1);
      next.set({ scaleX: displayW / nativeW, scaleY: displayW / nativeW });
      const nextMeta = next as MediaMeta;
      nextMeta.infinityObjectId = meta.infinityObjectId;
      nextMeta.name = meta.name;
      canvas.remove(obj);
      canvas.insertAt(index >= 0 ? index : canvas.getObjects().length, next);
    } catch {
      // Keep placeholder if media cannot be restored.
    }
  }
}

export function playActiveAudio(obj: FabricObject | null | undefined): boolean {
  if (!obj) return false;
  const meta = obj as MediaMeta;
  if (meta.infinityMediaKind !== "audio") return false;
  const src =
    typeof meta.infinityMediaSrc === "string" ? meta.infinityMediaSrc.trim() : "";
  if (!src) return false;
  const audio = new Audio(src);
  void audio.play();
  return true;
}

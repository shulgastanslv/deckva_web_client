const MAX_EDGE = 720;
const TARGET_BITS = 1_200_000;
const MAX_DATA_URL = 6_500_000;

function pickMime(): string {
  const types = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  if (typeof MediaRecorder === "undefined") return "";
  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = src;
    const fail = () => reject(new Error("video"));
    video.addEventListener("error", fail, { once: true });
    video.addEventListener(
      "loadeddata",
      () => resolve(video),
      { once: true },
    );
    void video.load();
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("read"));
    reader.readAsDataURL(blob);
  });
}

/** Re-encode a clip to a canvas-friendly size. Falls back to the source blob. */
export async function compressVideoBlob(source: Blob): Promise<Blob> {
  if (typeof document === "undefined") return source;
  const mime = pickMime();
  if (!mime || typeof HTMLCanvasElement === "undefined") return source;

  const objectUrl = URL.createObjectURL(source);
  try {
    const video = await loadVideo(objectUrl);
    const srcW = Math.max(1, video.videoWidth || 640);
    const srcH = Math.max(1, video.videoHeight || 360);
    const scale = Math.min(1, MAX_EDGE / Math.max(srcW, srcH));
    const width = Math.max(2, Math.round((srcW * scale) / 2) * 2);
    const height = Math.max(2, Math.round((srcH * scale) / 2) * 2);
    if (scale === 1 && source.size <= 1_800_000 && source.type.includes("mp4")) {
      return source;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof canvas.captureStream !== "function") return source;

    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: TARGET_BITS,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    const stopped = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () =>
        resolve(new Blob(chunks, { type: mime.split(";")[0] }));
      recorder.onerror = () => reject(new Error("record"));
    });

    recorder.start(200);
    video.currentTime = 0;
    await video.play().catch(() => undefined);
    const limitMs = Math.min(
      30_000,
      Math.max(2_000, Math.round(((video.duration || 6) + 0.4) * 1000)),
    );
    await new Promise<void>((resolve) => {
      const started = Date.now();
      const draw = () => {
        ctx.drawImage(video, 0, 0, width, height);
        if (video.ended || Date.now() - started > limitMs) {
          resolve();
          return;
        }
        requestAnimationFrame(draw);
      };
      video.addEventListener("ended", () => resolve(), { once: true });
      draw();
    });
    if (recorder.state !== "inactive") recorder.stop();
    stream.getTracks().forEach((track) => track.stop());
    const compressed = await stopped;
    return compressed.size > 0 && compressed.size < source.size
      ? compressed
      : source;
  } catch {
    return source;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function compressVideoToDataUrl(source: Blob): Promise<string> {
  const compressed = await compressVideoBlob(source);
  const dataUrl = await blobToDataUrl(compressed);
  if (dataUrl.length <= MAX_DATA_URL) return dataUrl;
  const smaller = await compressVideoBlob(compressed);
  return blobToDataUrl(smaller);
}

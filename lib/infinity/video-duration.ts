import {
  MAX_VIDEO_SECONDS,
  VIDEO_TOO_LONG,
  videoDurationTooLong,
} from "@/lib/infinity/video-limits";

export { MAX_VIDEO_SECONDS, VIDEO_TOO_LONG, videoDurationTooLong };

function waitForEvent(target: HTMLVideoElement, event: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const onOk = () => {
      cleanup();
      resolve();
    };
    const onErr = () => {
      cleanup();
      reject(new Error("video"));
    };
    const cleanup = () => {
      target.removeEventListener(event, onOk);
      target.removeEventListener("error", onErr);
    };
    target.addEventListener(event, onOk, { once: true });
    target.addEventListener("error", onErr, { once: true });
  });
}

/** Read a clip length. Unknown or live duration stays non-finite. */
export async function readVideoDuration(src: string): Promise<number> {
  const value = src.trim();
  if (!value || typeof document === "undefined") return Number.NaN;
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.src = value;
  try {
    await waitForEvent(video, "loadedmetadata");
    if (Number.isFinite(video.duration) && video.duration > 0) {
      return video.duration;
    }
    video.currentTime = 1e6;
    await waitForEvent(video, "seeked").catch(() => undefined);
    return video.duration;
  } catch {
    return Number.NaN;
  } finally {
    video.removeAttribute("src");
    video.load();
  }
}

export async function assertCanvasVideoDuration(src: string): Promise<void> {
  const duration = await readVideoDuration(src);
  if (videoDurationTooLong(duration)) {
    throw new Error(VIDEO_TOO_LONG);
  }
}

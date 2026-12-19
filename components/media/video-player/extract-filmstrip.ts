import { clamp, isSameOriginUrl } from "./helpers";
import {
  filmstripCache,
  THUMB_H,
  THUMB_W,
  type FrameSource,
} from "./filmstrip";

export function startFilmstripExtraction(input: {
  src: string;
  thumbnails?: string[];
  filmstripFrames: number;
  framesRef: { current: FrameSource[] };
  paintFilmstrip: () => void;
}): () => void {
  let cancelled = false;
  const { src, thumbnails, filmstripFrames, framesRef, paintFilmstrip } = input;

  const cacheKey = thumbnails?.length
    ? `thumbs:${thumbnails.join("|")}`
    : `video:${src}:${filmstripFrames}`;
  const cached = filmstripCache.get(cacheKey);
  if (cached && cached.length > 0) {
    framesRef.current = cached;
    paintFilmstrip();
    return () => {};
  }

  framesRef.current = [];
  paintFilmstrip();

  if (thumbnails && thumbnails.length > 0) {
    const loaded: FrameSource[] = [];
    let done = 0;
    thumbnails.forEach((url, idx) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        loaded[idx] = img;
        done++;
        if (done === thumbnails.length) {
          const clean = loaded.filter(Boolean);
          framesRef.current = clean;
          filmstripCache.set(cacheKey, clean);
          paintFilmstrip();
        }
      };
      img.onerror = () => {
        done++;
      };
      img.src = url;
    });
    return () => {
      cancelled = true;
    };
  }

  const count = clamp(filmstripFrames, 6, 16);
  const probe = document.createElement("video");
  probe.muted = true;
  probe.playsInline = true;
  probe.preload = "auto";
  if (!isSameOriginUrl(src)) probe.crossOrigin = "anonymous";

  const cleanupProbe = () => {
    probe.pause();
    probe.removeAttribute("src");
    probe.load();
  };

  const extract = async () => {
    try {
      await new Promise<void>((resolve, reject) => {
        probe.onloadeddata = () => resolve();
        probe.onerror = () => reject(new Error("probe load failed"));
        probe.src = src;
      });
      if (cancelled) return;
      const dur = probe.duration;
      if (!Number.isFinite(dur) || dur <= 0) return;

      const collected: FrameSource[] = [];
      for (let i = 0; i < count; i++) {
        if (cancelled) return;
        const targetT =
          count === 1
            ? dur * 0.5
            : (i / (count - 1)) * Math.max(0.05, dur - 0.14) + 0.06;
        await new Promise<void>((resolve) => {
          const done = () => {
            window.clearTimeout(timer);
            probe.removeEventListener("seeked", done);
            resolve();
          };
          const timer = window.setTimeout(done, 1500);
          probe.addEventListener("seeked", done, { once: true });
          try {
            probe.currentTime = clamp(targetT, 0, Math.max(0, dur - 0.05));
          } catch {
            done();
          }
        });
        if (cancelled) return;

        const tile = document.createElement("canvas");
        tile.width = THUMB_W;
        tile.height = THUMB_H;
        const tctx = tile.getContext("2d");
        if (!tctx) continue;

        const vw = probe.videoWidth || THUMB_W;
        const vh = probe.videoHeight || THUMB_H;
        const scale = Math.max(THUMB_W / vw, THUMB_H / vh);
        const cw = THUMB_W / scale;
        const ch = THUMB_H / scale;
        tctx.drawImage(
          probe,
          (vw - cw) * 0.5,
          (vh - ch) * 0.5,
          cw,
          ch,
          0,
          0,
          THUMB_W,
          THUMB_H,
        );
        if (i === 0) tctx.getImageData(0, 0, 1, 1);

        collected.push(tile);
        framesRef.current = [...collected];
        if (i === 0 || i === count - 1) paintFilmstrip();
      }
      if (!cancelled && collected.length > 0) {
        filmstripCache.set(cacheKey, collected);
        paintFilmstrip();
      }
    } catch {
      // Cross-origin without CORS: stay cleanly on architectural Bayer rail with zero console noise
    } finally {
      cleanupProbe();
    }
  };

  void extract();
  return () => {
    cancelled = true;
    cleanupProbe();
  };
}

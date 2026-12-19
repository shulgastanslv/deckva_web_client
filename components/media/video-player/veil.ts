import { BAYER8, clamp01, packRgba } from "./helpers";

export function startBufferVeil(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const gridCanvas = document.createElement("canvas");
  const gridCtx = gridCanvas.getContext("2d");
  if (!gridCtx) return () => {};

  let raf = 0;
  let time = 0;
  let last = 0;
  let gCols = 0;
  let gRows = 0;
  let gridImg: ImageData | null = null;
  let gridU32: Uint32Array | null = null;

  const tick = (now: number) => {
    const dt = last ? Math.min(1 / 24, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;

    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w > 0 && h > 0) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const pitch = 3;
      const cols = Math.max(1, Math.ceil(w / pitch));
      const rows = Math.max(1, Math.ceil(h / pitch));
      if (cols !== gCols || rows !== gRows || !gridImg || !gridU32) {
        gCols = cols;
        gRows = rows;
        gridCanvas.width = cols;
        gridCanvas.height = rows;
        gridImg = gridCtx.createImageData(cols, rows);
        gridU32 = new Uint32Array(gridImg.data.buffer);
      }
      const u32 = gridU32;
      u32.fill(0);
      const scanU = ((time * 0.72) % 1.4) - 0.2;
      for (let r = 0; r < rows; r++) {
        const v = (r + 0.5) / rows;
        const bRow = (r & 7) << 3;
        const rowOff = r * cols;
        for (let c = 0; c < cols; c++) {
          const u = (c + 0.5) / cols;
          const d = u - scanU;
          const band = Math.exp(-(d * d) / 0.032);
          const sheen = 0.14 + 0.12 * Math.sin(u * 5 + v * 3 + time * 1.4) + band * 0.42;
          const bayer = BAYER8[bRow | (c & 7)];
          const hit = clamp01((sheen - bayer + 0.05) / 0.14);
          if (hit > 0.02) {
            const alpha = hit * (0.28 + band * 0.46) * 255;
            u32[rowOff + c] = packRgba(220, 228, 244, alpha);
          }
        }
      }
      gridCtx.putImageData(gridImg, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(gridCanvas, 0, 0, cols * pitch, rows * pitch);
    }
    raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}

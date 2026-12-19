const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);


export function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const span = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[row + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / span;
      sum += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / span;
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

/** Grow (keep = 1) or shrink (keep = 0) a mask by a square of radius r, one axis at a time. */
export function morph(src: Uint8Array, w: number, h: number, r: number, keep: 0 | 1) {
  const tmp = new Uint8Array(src.length);
  const out = new Uint8Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 1 - keep;
      for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i++) {
        if (src[y * w + i] === keep) {
          v = keep;
          break;
        }
      }
      tmp[y * w + x] = v;
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let v = 1 - keep;
      for (let i = Math.max(0, y - r); i <= Math.min(h - 1, y + r); i++) {
        if (tmp[i * w + x] === keep) {
          v = keep;
          break;
        }
      }
      out[y * w + x] = v;
    }
  }
  return out;
}

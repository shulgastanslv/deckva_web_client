"""Wrap high-res brand-kit JPEGs in self-contained SVG files (transparent bg)."""

from __future__ import annotations

import base64
import io
from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "brand-kit"
EMBED_SIDE = 1024
WHITE_T = 248


def remove_edge_white(im: Image.Image) -> Image.Image:
  rgba = im.convert("RGBA")
  w, h = rgba.size
  px = rgba.load()
  seen = bytearray(w * h)
  q: deque[tuple[int, int]] = deque()

  def is_bg(x: int, y: int) -> bool:
    r, g, b, _a = px[x, y]
    return r >= WHITE_T and g >= WHITE_T and b >= WHITE_T

  def push(x: int, y: int) -> None:
    i = y * w + x
    if seen[i] or not is_bg(x, y):
      return
    seen[i] = 1
    q.append((x, y))

  for x in range(w):
    push(x, 0)
    push(x, h - 1)
  for y in range(h):
    push(0, y)
    push(w - 1, y)

  while q:
    x, y = q.popleft()
    px[x, y] = (255, 255, 255, 0)
    if x > 0:
      push(x - 1, y)
    if x + 1 < w:
      push(x + 1, y)
    if y > 0:
      push(x, y - 1)
    if y + 1 < h:
      push(x, y + 1)

  return rgba


def main() -> None:
  for stem in ("empty-deck", "empty-spark"):
    src = Image.open(ROOT / f"{stem}.jpg").convert("RGB")
    if max(src.size) != EMBED_SIDE:
      src = src.resize((EMBED_SIDE, EMBED_SIDE), Image.Resampling.LANCZOS)
    rgba = remove_edge_white(src)
    # Keep a transparent PNG next to SVG for non-SVG consumers.
    rgba.save(ROOT / f"{stem}.png", "PNG", optimize=True)
    buf = io.BytesIO()
    rgba.save(buf, format="PNG", optimize=True)
    raw = buf.getvalue()
    b64 = base64.b64encode(raw).decode("ascii")
    side = EMBED_SIDE
    svg = (
      '<svg xmlns="http://www.w3.org/2000/svg" '
      'xmlns:xlink="http://www.w3.org/1999/xlink" '
      f'viewBox="0 0 {side} {side}" width="{side}" height="{side}" '
      'role="img" aria-hidden="true">\n'
      f'  <image width="{side}" height="{side}" '
      f'href="data:image/png;base64,{b64}" '
      f'xlink:href="data:image/png;base64,{b64}" '
      'preserveAspectRatio="xMidYMid meet"/>\n'
      "</svg>\n"
    )
    out = ROOT / f"{stem}.svg"
    out.write_text(svg, encoding="utf-8")
    print(stem, "svg_kb", round(out.stat().st_size / 1024))


if __name__ == "__main__":
  main()

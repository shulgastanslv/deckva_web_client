import type { Box, SnowLayout } from "@/components/effects/snowfall-layout";


export type ShapeMap = {
  /** One entry per mask pixel: -1 where nothing is drawn, else how many levels in front of the back the shape stands. */
  level: Int8Array;
  maxLevel: number;
};

const SHAPES = "path,rect,circle,ellipse,polygon,polyline,line,text,use";
const NONRENDER = "defs,symbol,clipPath,mask,pattern,marker";

const idColor = (id: number) => `rgb(${((id & 31) << 3) | 4},${((id >> 5) << 3) | 4},128)`;

function colorAlpha(color: string) {
  const m = /rgba?\(([^)]+)\)/.exec(color);
  if (!m) return color === "transparent" ? 0 : 1;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 4) return 1;
  const a = parseFloat(parts[3]);
  return parts[3].endsWith("%") ? a / 100 : a;
}

function paintAlpha(paint: string, doc: Document) {
  if (!paint || paint === "none") return 0;
  const url = /url\(["']?#([^"')]+)["']?\)/.exec(paint);
  if (!url) return colorAlpha(paint);
  const grad = doc.getElementById(url[1]);
  const stops = grad ? grad.querySelectorAll("stop") : null;
  if (!stops || !stops.length) return 1;
  let max = 0;
  stops.forEach((stop) => {
    const cs = getComputedStyle(stop);
    max = Math.max(max, (parseFloat(cs.stopOpacity) || 0) * colorAlpha(cs.stopColor));
  });
  return max;
}

function opacityChain(el: Element, root: Element) {
  let o = 1;
  for (let node: Element | null = el; node; node = node.parentElement) {
    o *= parseFloat(getComputedStyle(node).opacity) || 0;
    if (node === root) break;
  }
  return o;
}

/** Draw the SVG with each visible shape in its own flat colour. Returns how many shapes it drew. */
async function drawSvgIds(ctx: CanvasRenderingContext2D, svg: SVGSVGElement, x: number, y: number, w: number, h: number, box: Box) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const live = Array.from(svg.querySelectorAll(SHAPES));
  const copies = Array.from(clone.querySelectorAll(SHAPES)) as SVGElement[];
  let id = 0;
  live.forEach((el, i) => {
    const copy = copies[i];
    if (!copy || el.closest(NONRENDER)) return;
    const hide = () => copy.setAttribute("display", "none");
    if (el.closest('[data-snow="ignore"]')) return hide();
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return hide();
    const o = opacityChain(el, svg);
    const fill = o * (parseFloat(cs.fillOpacity) || 0) * paintAlpha(cs.fill, el.ownerDocument) >= 0.5;
    const stroke = (parseFloat(cs.strokeWidth) || 0) > 0 && o * (parseFloat(cs.strokeOpacity) || 0) * paintAlpha(cs.stroke, el.ownerDocument) >= 0.5;
    if (!fill && !stroke) return hide();
    if (id >= 1023) return hide();
    const color = idColor(++id);
    copy.style.setProperty("fill", fill ? color : "none", "important");
    copy.style.setProperty("stroke", stroke ? color : "none", "important");
  });
  if (!id) return 0;
  clone.querySelectorAll("*").forEach((node) => {
    const style = (node as SVGElement).style;
    if (!style) return;
    style.setProperty("opacity", "1", "important");
    style.setProperty("fill-opacity", "1", "important");
    style.setProperty("stroke-opacity", "1", "important");
    style.setProperty("filter", "none", "important");
  });
  if (!clone.getAttribute("viewBox")) clone.setAttribute("viewBox", `0 0 ${box.w} ${box.h}`);
  clone.removeAttribute("class");
  clone.removeAttribute("style");
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  clone.style.setProperty("shape-rendering", "crispEdges");
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  await img.decode();
  ctx.drawImage(img, x, y, w, h);
  return id;
}

function drawBox(ctx: CanvasRenderingContext2D, el: Element, x: number, y: number, w: number, h: number, scale: number) {
  const cs = getComputedStyle(el);
  const r = (v: string) => {
    const n = parseFloat(v) || 0;
    return Math.min(v.trim().endsWith("%") ? (n / 100) * Math.min(w, h) : n * scale, w / 2, h / 2);
  };
  ctx.fillStyle = idColor(1);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, [r(cs.borderTopLeftRadius), r(cs.borderTopRightRadius), r(cs.borderBottomRightRadius), r(cs.borderBottomLeftRadius)]);
  ctx.fill();
}

/**
 * Read the element into a level map at mask resolution. An inline SVG is read shape by shape; an image by its alpha;
 * anything else by its border box and radius.
 */
export async function readShape(target: Element, layout: SnowLayout): Promise<ShapeMap> {
  const { k, gw, gh, cell, box } = layout;
  const w = gw * k;
  const h = gh * k;
  const px = k / cell;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no 2d context");
  ctx.imageSmoothingEnabled = false;
  const bx = box.x * px;
  const by = box.y * px;
  const bw = box.w * px;
  const bh = box.h * px;
  let count = 0;
  let alphaOnly = false;
  let data: Uint8ClampedArray | null = null;
  try {
    if (target instanceof SVGSVGElement) count = await drawSvgIds(ctx, target, bx, by, bw, bh, box);
    else if (target instanceof HTMLImageElement && target.complete && target.naturalWidth) {
      ctx.drawImage(target, bx, by, bw, bh);
      count = 1;
      alphaOnly = true;
    }
    if (count) data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    count = 0;
  }
  if (!count || !data) {
    ctx.clearRect(0, 0, w, h);
    drawBox(ctx, target, bx, by, bw, bh, px);
    count = 1;
    alphaOnly = true;
    data = ctx.getImageData(0, 0, w, h).data;
  }

  const n = count;
  const ids = new Uint16Array(w * h);
  for (let i = 0, p = 0; i < ids.length; i++, p += 4) {
    if (data[p + 3] < 128) continue;
    const id = alphaOnly ? 1 : ((data[p] >> 3) & 31) | (((data[p + 1] >> 3) & 31) << 5);
    ids[i] = id >= 1 && id <= n ? id : 0;
  }

  // A shape stands on whatever earlier shape most of its outline touches; one that mostly touches nothing is at the back.
  const levels = new Int8Array(n + 1);
  if (n > 1 && n <= 300) {
    const stride = n + 1;
    const votes = new Int32Array(stride * stride);
    const vote = (a: number, b: number) => {
      if (a && (b === 0 || b < a)) votes[a * stride + b]++;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const a = ids[i];
        if (x + 1 < w && ids[i + 1] !== a) {
          vote(a, ids[i + 1]);
          vote(ids[i + 1], a);
        }
        if (y + 1 < h && ids[i + w] !== a) {
          vote(a, ids[i + w]);
          vote(ids[i + w], a);
        }
      }
    }
    for (let e = 1; e <= n; e++) {
      const none = votes[e * stride];
      let best = 0;
      let bestCount = 0;
      for (let f = 1; f < e; f++) {
        const c = votes[e * stride + f];
        if (c > bestCount) {
          bestCount = c;
          best = f;
        }
      }
      levels[e] = best && bestCount > none ? Math.min(3, levels[best] + 1) : 0;
    }
  }
  const level = new Int8Array(w * h);
  let maxLevel = 0;
  for (let i = 0; i < level.length; i++) {
    const id = ids[i];
    const l = id ? levels[id] : -1;
    level[i] = l;
    if (l > maxLevel) maxLevel = l;
  }
  return { level, maxLevel };
}


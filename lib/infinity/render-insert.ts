import type { ChartSpec, LayoutSpec } from "@/lib/infinity/insert-spec";

const INK = "#171717";
const MUTED = "#737373";
const LINE = "#e5e5e5";
const PAPER = "#ffffff";
const PALETTE = ["#2563eb", "#0f766e", "#c2410c", "#7c3aed", "#be123c", "#0369a1", "#4d7c0f", "#a16207"];

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = INK;
  ctx.textBaseline = "top";
  return { canvas, ctx };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) current = next;
    else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

export function renderChart(spec: ChartSpec): string {
  const rows = spec.rows.filter((row) => Number.isFinite(row.value));
  const width = 1080;
  const height = spec.type === "pie" ? 760 : 680;
  const { canvas, ctx } = canvasOf(width, height);
  ctx.font = "600 36px Inter, sans-serif";
  ctx.fillStyle = INK;
  ctx.fillText(spec.title || "Chart", 48, 36);

  if (rows.length === 0) return canvas.toDataURL("image/png");

  if (spec.type === "pie") {
    const total = rows.reduce((sum, row) => sum + Math.max(0, row.value), 0) || 1;
    const cx = 340;
    const cy = 400;
    const radius = 220;
    let angle = -Math.PI / 2;
    rows.forEach((row, index) => {
      const slice = (Math.max(0, row.value) / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = PALETTE[index % PALETTE.length]!;
      ctx.fill();
      angle += slice;
    });
    rows.forEach((row, index) => {
      const y = 150 + index * 52;
      ctx.fillStyle = PALETTE[index % PALETTE.length]!;
      ctx.fillRect(680, y, 22, 22);
      ctx.fillStyle = INK;
      ctx.font = "400 24px Inter, sans-serif";
      const pct = Math.round((Math.max(0, row.value) / total) * 100);
      ctx.fillText(`${row.label}  ${pct}%`, 716, y - 2);
    });
    return canvas.toDataURL("image/png");
  }

  const left = 88;
  const right = width - 48;
  const top = 120;
  const bottom = height - 88;
  const max = Math.max(...rows.map((row) => row.value), 1);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();

  if (spec.type === "bar") {
    const slot = (right - left) / rows.length;
    rows.forEach((row, index) => {
      const barH = ((bottom - top) * Math.max(0, row.value)) / max;
      const x = left + slot * index + slot * 0.22;
      const w = slot * 0.56;
      ctx.fillStyle = PALETTE[index % PALETTE.length]!;
      ctx.fillRect(x, bottom - barH, w, barH);
      ctx.fillStyle = MUTED;
      ctx.font = "400 20px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(row.label, x + w / 2, bottom + 16);
      ctx.fillStyle = INK;
      ctx.fillText(String(row.value), x + w / 2, bottom - barH - 28);
      ctx.textAlign = "left";
    });
    return canvas.toDataURL("image/png");
  }

  ctx.strokeStyle = PALETTE[0]!;
  ctx.lineWidth = 4;
  ctx.beginPath();
  rows.forEach((row, index) => {
    const x = left + ((right - left) * index) / Math.max(1, rows.length - 1);
    const y = bottom - ((bottom - top) * Math.max(0, row.value)) / max;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  rows.forEach((row, index) => {
    const x = left + ((right - left) * index) / Math.max(1, rows.length - 1);
    const y = bottom - ((bottom - top) * Math.max(0, row.value)) / max;
    ctx.fillStyle = PALETTE[0]!;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = MUTED;
    ctx.font = "400 20px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(row.label, x, bottom + 16);
    ctx.textAlign = "left";
  });
  return canvas.toDataURL("image/png");
}

export function renderLayout(spec: LayoutSpec): string {
  const width = 1080;
  const height = spec.kind === "timeline" || spec.kind === "icons" ? 860 : 720;
  const { canvas, ctx } = canvasOf(width, height);
  ctx.font = "600 36px Inter, sans-serif";
  ctx.fillStyle = INK;
  ctx.fillText(spec.title || "Layout", 48, 36);

  const items = spec.items.length
    ? spec.items
    : [{ title: "Item", body: "" }];

  if (spec.kind === "columns" || spec.kind === "compare") {
    const cols = Math.min(spec.kind === "compare" ? 2 : 3, Math.max(2, items.length));
    const gap = 24;
    const colW = (width - 96 - gap * (cols - 1)) / cols;
    items.slice(0, cols).forEach((item, index) => {
      const x = 48 + index * (colW + gap);
      ctx.fillStyle = "#f5f5f5";
      ctx.fillRect(x, 120, colW, 540);
      ctx.fillStyle = INK;
      ctx.font = "600 28px Inter, sans-serif";
      wrap(ctx, item.title, colW - 40).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 20, 148 + lineIndex * 34);
      });
      ctx.fillStyle = MUTED;
      ctx.font = "400 22px Inter, sans-serif";
      wrap(ctx, item.body, colW - 40).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 20, 250 + lineIndex * 30);
      });
    });
    return canvas.toDataURL("image/png");
  }

  if (spec.kind === "cards") {
    const cols = Math.min(3, Math.max(1, items.length));
    const gap = 20;
    const colW = (width - 96 - gap * (cols - 1)) / cols;
    items.slice(0, cols).forEach((item, index) => {
      const x = 48 + index * (colW + gap);
      ctx.fillStyle = "#f5f5f5";
      roundRect(ctx, x, 130, colW, 500, 18);
      ctx.fillStyle = PALETTE[index % PALETTE.length]!;
      ctx.beginPath();
      ctx.arc(x + 42, 178, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = "600 26px Inter, sans-serif";
      wrap(ctx, item.title, colW - 40).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 20, 220 + lineIndex * 32);
      });
      ctx.fillStyle = MUTED;
      ctx.font = "400 22px Inter, sans-serif";
      wrap(ctx, item.body, colW - 40).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 20, 320 + lineIndex * 30);
      });
    });
    return canvas.toDataURL("image/png");
  }

  items.forEach((item, index) => {
    const y = 120 + index * 112;
    if (spec.kind === "timeline") {
      ctx.fillStyle = PALETTE[0]!;
      ctx.beginPath();
      ctx.arc(72, y + 18, 10, 0, Math.PI * 2);
      ctx.fill();
      if (index < items.length - 1) {
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(72, y + 32);
        ctx.lineTo(72, y + 108);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = PALETTE[index % PALETTE.length]!;
      roundRect(ctx, 48, y, 44, 44, 10);
    }
    ctx.fillStyle = INK;
    ctx.font = "600 26px Inter, sans-serif";
    ctx.fillText(item.title, 120, y);
    ctx.fillStyle = MUTED;
    ctx.font = "400 22px Inter, sans-serif";
    wrap(ctx, item.body, 880).forEach((line, lineIndex) => {
      ctx.fillText(line, 120, y + 38 + lineIndex * 28);
    });
  });
  return canvas.toDataURL("image/png");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = src;
  });
}

function screenHole(image: HTMLImageElement): {
  x: number;
  y: number;
  width: number;
  height: number;
} | null {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const cx = Math.floor(width / 2);
  const cy = Math.floor(height / 2);
  const start = (cy * width + cx) * 4;
  if ((data[start + 3] ?? 255) > 20) return null;

  const seen = new Uint8Array(width * height);
  const stack = [cx, cy];
  let minX = cx;
  let minY = cy;
  let maxX = cx;
  let maxY = cy;
  let touchesEdge = false;
  while (stack.length) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const index = y * width + x;
    if (seen[index]) continue;
    seen[index] = 1;
    if ((data[index * 4 + 3] ?? 255) > 20) continue;
    if (x === 0 || y === 0 || x === width - 1 || y === height - 1) touchesEdge = true;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }
  if (touchesEdge) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

export async function composeMockup(
  deviceSrc: string,
  screenshotSrc?: string,
): Promise<string> {
  const device = await loadImage(deviceSrc);
  const canvas = document.createElement("canvas");
  canvas.width = device.naturalWidth;
  canvas.height = device.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");

  if (screenshotSrc) {
    const hole = screenHole(device);
    if (hole) {
      const shot = await loadImage(screenshotSrc);
      const scale = Math.max(hole.width / shot.naturalWidth, hole.height / shot.naturalHeight);
      const dw = shot.naturalWidth * scale;
      const dh = shot.naturalHeight * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(hole.x, hole.y, hole.width, hole.height);
      ctx.clip();
      ctx.drawImage(
        shot,
        hole.x + (hole.width - dw) / 2,
        hole.y + (hole.height - dh) / 2,
        dw,
        dh,
      );
      ctx.restore();
    }
  }

  ctx.drawImage(device, 0, 0);
  return canvas.toDataURL("image/png");
}

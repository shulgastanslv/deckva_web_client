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

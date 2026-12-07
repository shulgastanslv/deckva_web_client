import { applyCoverFitToImageNode } from "@/lib/ai/normalize-cover-images";
import type { FabricCanvasJSON, SlideItem } from "@/lib/types";

type Node = Record<string, unknown>;

const SKIP_ROLES = new Set(["frame", "handle", "swipe", "canvas", "icon", "split"]);

function typeOf(node: Node): string {
  return typeof node.type === "string" ? node.type.toLowerCase() : "";
}

function roleOf(node: Node): string {
  return typeof node.swibpRole === "string" ? node.swibpRole : "";
}

function num(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function hasSrc(node: Node): boolean {
  return typeof node.src === "string" && node.src.trim().length > 0;
}

function isPhotoImage(node: Node): boolean {
  if (typeOf(node) !== "image") return false;
  if (node.swibpIcon) return false;
  return !SKIP_ROLES.has(roleOf(node));
}

function isPlaceholderRect(node: Node): boolean {
  const type = typeOf(node);
  if (type !== "rect" && type !== "path" && type !== "polygon") return false;
  const slot = typeof node.swibpSlot === "string" ? node.swibpSlot : "";
  const role = roleOf(node);
  if (slot !== "image" && role !== "photo" && role !== "image") return false;
  return !SKIP_ROLES.has(role);
}

function isEmptyPhoto(node: Node): boolean {
  if (!isPhotoImage(node)) return false;
  if (!hasSrc(node)) return true;
  const src = String(node.src);
  return src.length < 12 || /placeholder|about:blank/i.test(src);
}

type Box = { left: number; top: number; w: number; h: number };

function boxOf(node: Node): Box {
  const w = Math.abs(num(node.width, 1) * (num(node.scaleX, 1) || 1));
  const h = Math.abs(num(node.height, 1) * (num(node.scaleY, 1) || 1));
  let left = num(node.left);
  let top = num(node.top);
  if (node.originX === "center") left -= w / 2;
  if (node.originY === "center") top -= h / 2;
  return { left, top, w, h };
}

function overlaps(a: Box, b: Box): boolean {
  const ix = Math.max(0, Math.min(a.left + a.w, b.left + b.w) - Math.max(a.left, b.left));
  const iy = Math.max(0, Math.min(a.top + a.h, b.top + b.h) - Math.max(a.top, b.top));
  return (ix * iy) / Math.max(1, a.w * a.h) > 0.45;
}

type Slot = {
  parent: Node[];
  index: number;
  kind: "rect" | "image";
  node: Node;
};

function collect(objects: Node[], out: Slot[]): void {
  for (let index = 0; index < objects.length; index += 1) {
    const node = objects[index];
    if (!node || typeof node !== "object") continue;
    if (isPlaceholderRect(node)) {
      const box = boxOf(node);
      const filled = objects.some(
        (other, otherIndex) =>
          otherIndex !== index &&
          other &&
          isPhotoImage(other) &&
          hasSrc(other) &&
          overlaps(box, boxOf(other)),
      );
      if (!filled) out.push({ parent: objects, index, kind: "rect", node });
    } else if (isEmptyPhoto(node)) {
      out.push({ parent: objects, index, kind: "image", node });
    }
    if (Array.isArray(node.objects)) collect(node.objects as Node[], out);
  }
}

export function countEmptyImageSlots(
  slides: { canvasJSON: FabricCanvasJSON }[],
): number {
  let count = 0;
  for (const slide of slides) {
    const objects = slide.canvasJSON.objects;
    if (!Array.isArray(objects)) continue;
    const slots: Slot[] = [];
    collect(objects, slots);
    count += slots.length;
  }
  return count;
}

function probeImageSize(src: string): Promise<{ width: number; height: number } | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width || 0;
      const height = img.naturalHeight || img.height || 0;
      resolve(width > 0 && height > 0 ? { width, height } : null);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function imageFromPlaceholder(
  rect: Node,
  src: string,
  natural: { width: number; height: number },
): Node {
  const frameW = Math.abs(num(rect.width, 1) * (num(rect.scaleX, 1) || 1));
  const frameH = Math.abs(num(rect.height, 1) * (num(rect.scaleY, 1) || 1));
  const node: Node = {
    type: "image",
    version: rect.version ?? "6.9.1",
    originX: rect.originX ?? "left",
    originY: rect.originY ?? "top",
    left: rect.left ?? 0,
    top: rect.top ?? 0,
    width: frameW,
    height: frameH,
    scaleX: 1,
    scaleY: 1,
    angle: rect.angle ?? 0,
    opacity: 1,
    fill: "",
    src,
    cropX: 0,
    cropY: 0,
    swibpSlot: "image",
    visible: true,
    flipX: false,
    flipY: false,
  };
  applyCoverFitToImageNode(
    node as Parameters<typeof applyCoverFitToImageNode>[0],
    natural.width,
    natural.height,
  );
  return node;
}

/**
 * Fills empty photo slots in order. Fewer photos than slots repeat from the start.
 * Returns null when there is nothing to place.
 */
export async function placeImagesInEmptySlots(
  slides: SlideItem[],
  sources: string[],
): Promise<SlideItem[] | null> {
  const photos = sources.map((src) => src.trim()).filter(Boolean);
  if (photos.length === 0) return null;

  const next = slides.map((slide) => ({
    ...slide,
    canvasJSON: structuredClone(slide.canvasJSON),
  }));

  const slots: Slot[] = [];
  for (const slide of next) {
    if (!Array.isArray(slide.canvasJSON.objects)) continue;
    collect(slide.canvasJSON.objects, slots);
  }
  if (slots.length === 0) return null;

  const sizes = await Promise.all(photos.map((src) => probeImageSize(src)));
  const inserts = new Map<Node[], { index: number; image: Node }[]>();
  let placed = 0;

  slots.forEach((slot, index) => {
    const photoIndex = index % photos.length;
    const src = photos[photoIndex]!;
    const size = sizes[photoIndex] ?? { width: 1080, height: 1080 };
    if (slot.kind === "image") {
      slot.node.src = src;
      applyCoverFitToImageNode(
        slot.node as Parameters<typeof applyCoverFitToImageNode>[0],
        size.width,
        size.height,
      );
      placed += 1;
      return;
    }
    const list = inserts.get(slot.parent) ?? [];
    list.push({
      index: slot.index,
      image: imageFromPlaceholder(slot.node, src, size),
    });
    inserts.set(slot.parent, list);
    placed += 1;
  });

  for (const [parent, items] of inserts) {
    items.sort((a, b) => b.index - a.index);
    for (const item of items) parent.splice(item.index + 1, 0, item.image);
  }

  return placed > 0 ? next : null;
}

function collectPhotos(objects: Node[], out: Node[]): void {
  for (const node of objects) {
    if (!node || typeof node !== "object") continue;
    if (isPhotoImage(node) && hasSrc(node)) out.push(node);
    if (Array.isArray(node.objects)) collectPhotos(node.objects as Node[], out);
  }
}

function stripPhotos(objects: Node[]): boolean {
  let changed = false;
  for (let index = objects.length - 1; index >= 0; index -= 1) {
    const node = objects[index];
    if (!node || typeof node !== "object") continue;
    if (isPhotoImage(node) && hasSrc(node)) {
      objects.splice(index, 1);
      changed = true;
      continue;
    }
    if (Array.isArray(node.objects) && stripPhotos(node.objects as Node[])) changed = true;
  }
  return changed;
}

/** "убери фото на первом слайде" → slide index. -1 means the current slide. */
export function parseRemovePhoto(text: string): { slideIndex: number } | null {
  const raw = text.toLowerCase();
  const removes = /(убери|убрать|удали|удалить|сними|снять|remove|delete|clear)/.test(raw);
  const photo = /(фото|картин|изображен|photo|image|picture)/.test(raw);
  if (!removes || !photo) return null;
  if (/(перв|first)/.test(raw) || /(?:слайд|slide)\s*1\b/.test(raw)) return { slideIndex: 0 };
  const numbered = raw.match(/(?:слайд|slide)\s*(\d+)/);
  if (numbered) return { slideIndex: Math.max(0, Number(numbered[1]) - 1) };
  const words: [RegExp, number][] = [
    [/втор|second/, 1],
    [/трет|third/, 2],
    [/четвер|fourth/, 3],
    [/пят|fifth/, 4],
  ];
  for (const [pattern, index] of words) {
    if (pattern.test(raw)) return { slideIndex: index };
  }
  return { slideIndex: -1 };
}

export function removeSlidePhotos(slides: SlideItem[], slideIndex: number): SlideItem[] | null {
  if (slideIndex < 0 || slideIndex >= slides.length) return null;
  const next = slides.map((slide) => ({
    ...slide,
    canvasJSON: structuredClone(slide.canvasJSON),
  }));
  const objects = next[slideIndex]?.canvasJSON.objects;
  if (!Array.isArray(objects) || !stripPhotos(objects)) return null;
  return next;
}

function coverPhoto(src: string, natural: { width: number; height: number }, width: number, height: number): Node {
  const node: Node = {
    type: "image",
    originX: "left",
    originY: "top",
    left: 0,
    top: 0,
    width,
    height,
    scaleX: 1,
    scaleY: 1,
    angle: 0,
    opacity: 1,
    src,
    cropX: 0,
    cropY: 0,
    swibpSlot: "image",
    visible: true,
  };
  applyCoverFitToImageNode(
    node as Parameters<typeof applyCoverFitToImageNode>[0],
    natural.width,
    natural.height,
  );
  return node;
}

/**
 * Puts uploaded photos on the slides, starting from `preferIndex`.
 * Empty slots first, then photos already on the canvas. If a slide has
 * neither, the first photo is placed as a full-slide image.
 */
export async function placeUploadedPhotos(
  slides: SlideItem[],
  sources: string[],
  preferIndex = 0,
): Promise<SlideItem[] | null> {
  const photos = sources.map((src) => src.trim()).filter(Boolean);
  if (photos.length === 0 || slides.length === 0) return null;

  const order = slides
    .map((_, index) => index)
    .sort((a, b) => Number(b === preferIndex) - Number(a === preferIndex) || a - b);

  const next = slides.map((slide) => ({
    ...slide,
    canvasJSON: structuredClone(slide.canvasJSON),
  }));

  const sizes = await Promise.all(photos.map((src) => probeImageSize(src)));
  const sizeAt = (index: number) => sizes[index] ?? { width: 1080, height: 1080 };
  let cursor = 0;

  const paint = (node: Node) => {
    if (cursor >= photos.length) return false;
    const src = photos[cursor]!;
    const size = sizeAt(cursor);
    node.src = src;
    applyCoverFitToImageNode(
      node as Parameters<typeof applyCoverFitToImageNode>[0],
      size.width,
      size.height,
    );
    cursor += 1;
    return true;
  };

  for (const index of order) {
    if (cursor >= photos.length) break;
    const slide = next[index];
    if (!slide) continue;
    if (!Array.isArray(slide.canvasJSON.objects)) slide.canvasJSON.objects = [];
    const objects = slide.canvasJSON.objects;
    const before = cursor;

    const slots: Slot[] = [];
    collect(objects, slots);
    const inserts = new Map<Node[], { index: number; image: Node }[]>();
    for (const slot of slots) {
      if (cursor >= photos.length) break;
      if (slot.kind === "image") {
        paint(slot.node);
        continue;
      }
      const src = photos[cursor]!;
      const size = sizeAt(cursor);
      const list = inserts.get(slot.parent) ?? [];
      list.push({ index: slot.index, image: imageFromPlaceholder(slot.node, src, size) });
      inserts.set(slot.parent, list);
      cursor += 1;
    }
    for (const [parent, items] of inserts) {
      items.sort((a, b) => b.index - a.index);
      for (const item of items) parent.splice(item.index + 1, 0, item.image);
    }

    if (cursor === before) {
      const existing: Node[] = [];
      collectPhotos(objects, existing);
      for (const node of existing) {
        if (!paint(node)) break;
      }
    }

    if (cursor === before && index === preferIndex) {
      const width = num(slide.canvasJSON.width, 1080) || 1080;
      const height = num(slide.canvasJSON.height, 1080) || 1080;
      const image = coverPhoto(photos[cursor]!, sizeAt(cursor), width, height);
      const backdrop = objects[0];
      const backdropBox = backdrop ? boxOf(backdrop) : null;
      const covers =
        backdrop &&
        backdropBox &&
        backdropBox.w >= width * 0.85 &&
        backdropBox.h >= height * 0.85;
      if (covers) objects.splice(1, 0, image);
      else objects.push(image);
      cursor += 1;
    }
  }

  return cursor > 0 ? next : null;
}

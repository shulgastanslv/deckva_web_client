import { applyFontToSlide, paintSlide, type PaletteSlot, type ProjectPalette } from "@/lib/canvas/document";
import type { FabricCanvasJSON } from "@/lib/types";

const TEXT_TYPES = new Set(["text", "i-text", "textbox", "itext"]);
const SHAPE_TYPES = new Set(["rect", "circle", "ellipse", "triangle", "polygon", "path", "line"]);
const SKIP_ROLES = new Set(["grid", "canvas", "effect"]);
const PALETTE_SLOTS = new Set<PaletteSlot>(["background", "text", "accent", "card"]);

export type EditObject = {
  id: string;
  type: "text" | "shape" | "image";
  role?: string;
  style?: string;
  slot?: string;
  text?: string;
  fill?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: string;
  opacity?: number;
  lineHeight?: number;
  /** Photo placeholder with no bitmap yet. */
  empty?: boolean;
};

export type EditDocument = {
  title: string;
  aspectRatio: string;
  palette: ProjectPalette;
  focusIds: string[];
  slides: {
    index: number;
    background?: string;
    objects: EditObject[];
  }[];
};

export type EditObjectPatch = {
  id: string;
  text?: string;
  fill?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: string;
  opacity?: number;
  lineHeight?: number;
  charSpacing?: number;
};

export type EditPatch = {
  summary?: string;
  palette?: Partial<ProjectPalette>;
  fontFamily?: string;
  slides?: {
    index: number;
    background?: string;
    objects?: EditObjectPatch[];
  }[];
};

type Node = Record<string, unknown>;

function typeOf(node: Node): string {
  return typeof node.type === "string" ? node.type.toLowerCase() : "";
}

function isText(node: Node): boolean {
  return TEXT_TYPES.has(typeOf(node));
}

function num(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function walk(
  objects: Node[],
  prefix: string,
  visit: (node: Node, id: string) => void,
): void {
  objects.forEach((node, index) => {
    if (!node || typeof node !== "object") return;
    const id = prefix ? `${prefix}.${index}` : String(index);
    visit(node, id);
    if (Array.isArray(node.objects)) walk(node.objects as Node[], id, visit);
  });
}

function include(node: Node): boolean {
  const role = typeof node.swibpRole === "string" ? node.swibpRole : "";
  if (SKIP_ROLES.has(role) || node.swibpEffect) return false;
  const type = typeOf(node);
  if (TEXT_TYPES.has(type) || type === "image") return true;
  if (!SHAPE_TYPES.has(type)) return false;
  const w = Math.abs(num(node.width, 1) * (num(node.scaleX, 1) || 1));
  const h = Math.abs(num(node.height, 1) * (num(node.scaleY, 1) || 1));
  return w >= 12 || h >= 12;
}

function snapshotObject(node: Node, id: string): EditObject | null {
  if (!include(node)) return null;
  const type = typeOf(node);
  const role = typeof node.swibpRole === "string" ? node.swibpRole : undefined;
  const style = typeof node.swibpStyle === "string" ? node.swibpStyle : undefined;
  const slot = typeof node.swibpSlot === "string" ? node.swibpSlot : undefined;
  const base: EditObject = {
    id,
    type: type === "image" ? "image" : isText(node) ? "text" : "shape",
    ...(role ? { role } : {}),
    ...(style ? { style } : {}),
    ...(slot ? { slot } : {}),
  };
  if (typeof node.opacity === "number" && node.opacity < 1) base.opacity = node.opacity;
  if (typeof node.fill === "string" && node.fill && !node.fill.startsWith("data:")) {
    base.fill = node.fill.slice(0, 32);
  }
  if (isText(node)) {
    if (typeof node.text === "string") base.text = node.text.slice(0, 500);
    if (typeof node.fontFamily === "string") base.fontFamily = node.fontFamily;
    if (typeof node.fontSize === "number") base.fontSize = node.fontSize;
    if (typeof node.fontWeight === "string" || typeof node.fontWeight === "number") {
      base.fontWeight = String(node.fontWeight);
    }
    if (typeof node.textAlign === "string") base.textAlign = node.textAlign;
    if (typeof node.lineHeight === "number") base.lineHeight = node.lineHeight;
    return base;
  }
  if (type === "image") {
    const src = typeof node.src === "string" ? node.src.trim() : "";
    base.empty = src.length === 0;
    delete base.fill;
    return base;
  }
  if (slot === "image") base.empty = true;
  return base;
}

export function buildEditDocument(input: {
  title: string;
  aspectRatio: string;
  palette: ProjectPalette;
  slides: { canvasJSON: FabricCanvasJSON }[];
  focusIds: string[];
}): EditDocument {
  return {
    title: input.title.slice(0, 120),
    aspectRatio: input.aspectRatio,
    palette: input.palette,
    focusIds: input.focusIds.slice(0, 40),
    slides: input.slides.slice(0, 12).map((slide, index) => {
      const objects: EditObject[] = [];
      const list = Array.isArray(slide.canvasJSON.objects) ? slide.canvasJSON.objects : [];
      walk(list, "", (node, id) => {
        if (objects.length >= 40) return;
        const row = snapshotObject(node, `${index}:${id}`);
        if (row) objects.push(row);
      });
      const background =
        typeof slide.canvasJSON.background === "string" ? slide.canvasJSON.background : undefined;
      return {
        index,
        ...(background ? { background } : {}),
        objects,
      };
    }),
  };
}

const HEX = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function hex(value: unknown): string | null {
  return typeof value === "string" && HEX.test(value.trim()) ? value.trim().toLowerCase() : null;
}

function findNode(objects: Node[], path: string): Node | null {
  const parts = path.split(".").map((part) => Number(part));
  if (parts.some((part) => !Number.isInteger(part) || part < 0)) return null;
  let list: Node[] | null = objects;
  let node: Node | null = null;
  for (const index of parts) {
    if (!list || !list[index]) return null;
    node = list[index]!;
    list = Array.isArray(node.objects) ? (node.objects as Node[]) : null;
  }
  return node;
}

function applyObjectPatch(node: Node, patch: EditObjectPatch): boolean {
  let changed = false;
  if (typeof patch.text === "string" && isText(node) && node.text !== patch.text) {
    node.text = patch.text;
    changed = true;
  }
  const fill = hex(patch.fill);
  if (
    fill &&
    typeOf(node) !== "image" &&
    typeof node.fill === "string" &&
    node.fill.toLowerCase() !== fill
  ) {
    node.fill = fill;
    if (node.swibpSlot) node.swibpSlot = "";
    changed = true;
  }
  if (isText(node)) {
    if (patch.fontFamily && node.fontFamily !== patch.fontFamily) {
      node.fontFamily = patch.fontFamily;
      changed = true;
    }
    if (typeof patch.fontSize === "number" && node.fontSize !== patch.fontSize) {
      node.fontSize = patch.fontSize;
      changed = true;
    }
    if (patch.fontWeight && String(node.fontWeight) !== patch.fontWeight) {
      node.fontWeight = patch.fontWeight;
      changed = true;
    }
    if (patch.textAlign && node.textAlign !== patch.textAlign) {
      node.textAlign = patch.textAlign;
      changed = true;
    }
    if (typeof patch.lineHeight === "number" && node.lineHeight !== patch.lineHeight) {
      node.lineHeight = patch.lineHeight;
      changed = true;
    }
    if (typeof patch.charSpacing === "number" && node.charSpacing !== patch.charSpacing) {
      node.charSpacing = patch.charSpacing;
      changed = true;
    }
  }
  if (typeof patch.opacity === "number" && node.opacity !== patch.opacity) {
    node.opacity = patch.opacity;
    changed = true;
  }
  return changed;
}

export function applyEditPatch(
  slides: FabricCanvasJSON[],
  patch: EditPatch,
): { slides: FabricCanvasJSON[]; changed: boolean } {
  let next = slides.map((slide) => slide);
  let changed = false;

  if (patch.fontFamily) {
    next = next.map((slide) => applyFontToSlide(slide, patch.fontFamily!));
    changed = true;
  }

  if (patch.palette) {
    for (const key of Object.keys(patch.palette) as PaletteSlot[]) {
      const color = patch.palette[key];
      if (!color || !PALETTE_SLOTS.has(key) || !hex(color)) continue;
      next = next.map((slide) => paintSlide(slide, key, color));
      changed = true;
    }
  }

  for (const slidePatch of patch.slides ?? []) {
    const current = next[slidePatch.index];
    if (!current) continue;
    let slide = current;
    let slideChanged = false;
    const background = hex(slidePatch.background);
    if (background && slide.background?.toLowerCase() !== background) {
      slide = { ...slide, background };
      slideChanged = true;
    }
    if (slidePatch.objects?.length) {
      const cloned = structuredClone(slide.objects ?? []) as Node[];
      let objectsChanged = false;
      for (const objectPatch of slidePatch.objects) {
        const split = objectPatch.id.split(":");
        const path = split.length > 1 ? split.slice(1).join(":") : split[0]!;
        const prefix = split.length > 1 ? Number(split[0]) : slidePatch.index;
        if (prefix !== slidePatch.index) continue;
        const node = findNode(cloned, path);
        if (!node) continue;
        if (applyObjectPatch(node, objectPatch)) objectsChanged = true;
      }
      if (objectsChanged) {
        slide = { ...slide, objects: cloned };
        slideChanged = true;
      }
    }
    if (slideChanged) {
      next = next.map((item, index) => (index === slidePatch.index ? slide : item));
      changed = true;
    }
  }

  return { slides: next, changed };
}

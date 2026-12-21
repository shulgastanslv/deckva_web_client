import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager";

type TextMeta = FabricObject & {
  text?: string;
  fontSize?: number;
  infinityObjectId?: string;
  infinityFrameId?: string;
  infinityLayerRole?: string;
  name?: string;
};

function clipHeading(text: string) {
  return text.replace(/\s+/g, " ").trim().slice(0, 80);
}

function textOf(obj: FabricObject) {
  const meta = obj as TextMeta;
  return typeof meta.text === "string" ? clipHeading(meta.text) : "";
}

function isTextObject(obj: FabricObject) {
  const type = obj.type?.toLowerCase() ?? "";
  return type === "textbox" || type === "i-text" || type === "text";
}

function fontSizeOf(obj: FabricObject) {
  const size = (obj as TextMeta).fontSize;
  return typeof size === "number" ? size : 0;
}

function frameIdOf(obj: FabricObject) {
  const id = (obj as TextMeta).infinityObjectId;
  return typeof id === "string" ? id.trim() : "";
}

/** Heading text living on a canvas frame, or the object's own text. */
export function headingFromCanvasObject(
  manager: InfinityManager | null | undefined,
  obj: FabricObject,
): string {
  const own = textOf(obj);
  if (own && !isInfinityFrame(obj)) return own;
  if (!isInfinityFrame(obj) || !manager) return own;

  const frameId = frameIdOf(obj);
  if (!frameId) return "";

  const children = manager.getObjects().filter((item) => {
    const id = (item as TextMeta).infinityFrameId;
    return typeof id === "string" && id.trim() === frameId;
  });

  const headed = children.find((item) => {
    const role = (item as TextMeta).infinityLayerRole?.trim();
    return role === "heading" && Boolean(textOf(item));
  });
  if (headed) return textOf(headed);

  const texts = children
    .filter(isTextObject)
    .sort((a, b) => fontSizeOf(b) - fontSizeOf(a));
  return texts[0] ? textOf(texts[0]) : "";
}

export function exportItemLabel(input: {
  manager: InfinityManager | null | undefined;
  obj: FabricObject;
  index: number;
  total: number;
  canvasTitle: string;
}): string {
  const heading = headingFromCanvasObject(input.manager, input.obj);
  if (heading) return heading;
  const title = input.canvasTitle.trim();
  if (title) {
    return input.total > 1 ? `${title} ${input.index + 1}` : title;
  }
  if (isInfinityFrame(input.obj)) return `Frame ${input.index + 1}`;
  if (input.obj.type === "image" || input.obj.type === "Image") {
    return `Image ${input.index + 1}`;
  }
  return `Item ${input.index + 1}`;
}

export function safeExportFilename(base: string, fallback = "carousel") {
  const next = base
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
  return next || fallback;
}

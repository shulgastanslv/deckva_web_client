import type { Canvas, FabricObject, Textbox } from "fabric";

type TextLike = Textbox & {
  initDimensions?: () => void;
  _clearCache?: () => void;
};

function isTextObject(obj: FabricObject): obj is TextLike {
  const type = (obj.type ?? "").toLowerCase();
  return type === "textbox" || type === "i-text" || type === "text";
}

/**
 * Recalculate textbox wrap + height after fonts become available.
 * Without this, Fabric keeps metrics from the fallback face and glyphs spill
 * past the selection bounds.
 */
export function remeasureTextObjects(objects: FabricObject[]): void {
  for (const obj of objects) {
    if (!isTextObject(obj)) continue;
    obj.set("dirty", true);
    obj._clearCache?.();
    if (typeof obj.initDimensions === "function") {
      obj.initDimensions();
    }
    obj.setCoords();
  }
}

export function remeasureCanvasText(canvas: Canvas): void {
  remeasureTextObjects(canvas.getObjects());
}

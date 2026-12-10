import type { FabricCanvasJSON } from "@/lib/types";

/** Rough Instagram feed safe areas for a single slide size. */
export function safeZoneInsets(size: { width: number; height: number }) {
  const side = Math.round(size.width * 0.0315); // ~34px on 1080
  const bottom = Math.round(size.height * 0.12);
  return {
    left: side,
    right: size.width - side,
    top: Math.round(size.height * 0.03),
    bottom: size.height - bottom,
  };
}

function objectBounds(obj: Record<string, unknown>): {
  left: number;
  top: number;
  right: number;
  bottom: number;
} | null {
  const left = typeof obj.left === "number" ? obj.left : null;
  const top = typeof obj.top === "number" ? obj.top : null;
  const width = typeof obj.width === "number" ? obj.width : 0;
  const height = typeof obj.height === "number" ? obj.height : 0;
  const scaleX = typeof obj.scaleX === "number" ? obj.scaleX : 1;
  const scaleY = typeof obj.scaleY === "number" ? obj.scaleY : 1;
  if (left == null || top == null) return null;
  const w = width * scaleX;
  const h = height * scaleY;
  return { left, top, right: left + w, bottom: top + h };
}

/** Heuristic: text objects that spill into side crop or bottom chrome. */
export function checkSafeZoneRisk(
  slides: FabricCanvasJSON[],
  size: { width: number; height: number },
): { risky: boolean; count: number } {
  const zone = safeZoneInsets(size);
  let count = 0;
  for (const slide of slides) {
    const objects = Array.isArray(slide.objects) ? slide.objects : [];
    for (const raw of objects) {
      if (!raw || typeof raw !== "object") continue;
      const obj = raw as Record<string, unknown>;
      const type = String(obj.type || "").toLowerCase();
      if (!type.includes("text")) continue;
      const box = objectBounds(obj);
      if (!box) continue;
      if (
        box.left < zone.left ||
        box.right > zone.right ||
        box.bottom > zone.bottom ||
        box.top < zone.top
      ) {
        count += 1;
      }
    }
  }
  return { risky: count > 0, count };
}

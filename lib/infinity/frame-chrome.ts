import type { FabricObject } from "fabric";

/** Figma-like selection blue for Frame as a distinct object type. */
export const FRAME_SELECTION_BLUE = "#0D99FF";

type FrameMeta = FabricObject & {
  infinityKind?: string;
  name?: string;
};

export function isInfinityFrame(obj: FabricObject | null | undefined): boolean {
  if (!obj) return false;
  const meta = obj as FrameMeta;
  return meta.infinityKind === "frame" || meta.name === "frame";
}

/** Blue border + solid blue corner handles — Frame reads as its own type. */
export function applyFrameChrome(obj: FabricObject) {
  obj.set({
    borderColor: FRAME_SELECTION_BLUE,
    cornerColor: FRAME_SELECTION_BLUE,
    cornerStrokeColor: FRAME_SELECTION_BLUE,
    cornerStyle: "rect",
    transparentCorners: false,
    borderScaleFactor: 1.5,
    cornerSize: 8,
  });
}

export function hydrateFrameChrome(objects: FabricObject[]) {
  for (const obj of objects) {
    if (isInfinityFrame(obj)) applyFrameChrome(obj);
  }
}

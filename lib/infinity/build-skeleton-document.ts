import {
  emptyInfinityDocument,
  FRAME_H,
  FRAME_W,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";

/** Placeholder frames shown while carousel generation runs. */
export function buildSkeletonDocument(
  slideCount: number,
  viewport?: InfinityDocument["viewport"],
): InfinityDocument {
  const count = Math.min(20, Math.max(1, Math.floor(slideCount)));
  const objects: Record<string, unknown>[] = [];

  for (let i = 0; i < count; i += 1) {
    const left = i * (FRAME_W + SLIDE_GAP);
    objects.push({
      type: "rect",
      version: "6.0.0",
      originX: "left",
      originY: "top",
      left,
      top: 0,
      width: FRAME_W,
      height: FRAME_H,
      fill: "rgba(163,163,163,0.14)",
      stroke: "rgba(163,163,163,0.35)",
      strokeWidth: 2,
      strokeDashArray: [16, 12],
      rx: 0,
      ry: 0,
      selectable: false,
      evented: false,
      name: "frame",
      infinityKind: "frame",
      infinitySkeleton: true,
      infinityObjectId: `skeleton_frame_${i + 1}`,
    });
  }

  return {
    ...emptyInfinityDocument(viewport),
    objects,
  };
}

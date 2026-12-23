import { formatFrameSize, parseAgentFormat } from "@/lib/ai/formats";
import {
  emptyInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
import { CanvasIdPrefix, skeletonFrameId } from "@/lib/keys";

function isSkeletonObject(obj: Record<string, unknown>): boolean {
  if (obj.infinitySkeleton === true) return true;
  const id = obj.infinityObjectId;
  if (typeof id === "string" && id.startsWith(CanvasIdPrefix.skeletonFrame)) {
    return true;
  }
  const dash = obj.strokeDashArray;
  return (
    obj.infinityKind === "frame" &&
    obj.selectable === false &&
    Array.isArray(dash) &&
    dash.length > 0
  );
}

export function documentHasSkeletons(doc: InfinityDocument): boolean {
  return doc.objects.some((obj) => isSkeletonObject(obj));
}

/** Placeholder frames shown while carousel generation runs. */
export function buildSkeletonDocument(
  slideCount: number,
  viewport?: InfinityDocument["viewport"],
  format?: string | null,
): InfinityDocument {
  const count = Math.min(20, Math.max(1, Math.floor(slideCount)));
  const size = formatFrameSize(parseAgentFormat(format));
  const objects: Record<string, unknown>[] = [];

  for (let i = 0; i < count; i += 1) {
    const left = i * (size.width + SLIDE_GAP);
    objects.push({
      type: "rect",
      version: "6.0.0",
      originX: "left",
      originY: "top",
      left,
      top: 0,
      width: size.width,
      height: size.height,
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
      infinityObjectId: skeletonFrameId(i + 1),
    });
  }

  return {
    ...emptyInfinityDocument(viewport),
    objects,
  };
}

/** Drop dashed placeholder frames left after a failed / empty generation. */
export function stripSkeletonFrames(doc: InfinityDocument): InfinityDocument {
  return {
    ...doc,
    objects: doc.objects.filter((obj) => !isSkeletonObject(obj)),
  };
}

export function documentHasOnlySkeletons(doc: InfinityDocument): boolean {
  return (
    doc.objects.length > 0 && doc.objects.every((obj) => isSkeletonObject(obj))
  );
}

/** Strip placeholders; empty boards keep viewport + generation history. */
export function documentWithoutSkeletons(
  doc: InfinityDocument,
): InfinityDocument {
  const cleaned = stripSkeletonFrames(doc);
  if (cleaned.objects.length > 0) return cleaned;
  return {
    ...emptyInfinityDocument(cleaned.viewport),
    generationHistory: cleaned.generationHistory ?? [],
  };
}

import { FabricObject } from "fabric";

import type {
  InfinityDocument,
  InfinitySelectionKind,
  InfinityTool,
  InfinityViewport,
} from "@/lib/infinity/types";

export type ChangeListener = (doc: InfinityDocument) => void;
export type ViewportListener = (viewport: InfinityViewport) => void;
export type ToolListener = (tool: InfinityTool) => void;
export type SelectionListener = (kind: InfinitySelectionKind) => void;

export type InfinityContextMenuPayload = {
  clientX: number;
  clientY: number;
  /** `canvas` = empty board; otherwise at least one object is selected. */
  target: "canvas" | "object";
};

export type ContextMenuListener = (payload: InfinityContextMenuPayload) => void;
export type ApplyAcrossSlidesOfferPayload = { role: string };

export type ApplyOfferListener = (
  payload: ApplyAcrossSlidesOfferPayload | null,
) => void;

export type FrameBgOfferPayload = { frameId: string };
export type FrameBgOfferListener = (
  payload: FrameBgOfferPayload | null,
) => void;

const MIN_ZOOM = 0.05;
const MAX_ZOOM = 4;
export const SELECTION_BLUE = "#0D99FF";

export type InfinityMeta = FabricObject & {
  infinityKind?: string;
  name?: string;
  infinityObjectId?: string;
  infinityFrameId?: string;
  infinityLayerRole?: string;
  infinityTargetWidth?: number;
  infinityTargetHeight?: number;
  infinityTargetLeft?: number;
  infinityTargetTop?: number;
  infinityFitMode?: string;
  infinityImageFx?: unknown;
  infinityLocked?: boolean;
  infinityMediaKind?: string;
  infinityFrameBgSrc?: string;
  infinityGroupId?: string;
  infinityGenerationId?: string;
  infinityInsertKind?: string;
  infinityInsertSpec?: string;
};

export type FrameDragState = {
  frameId: string;
  lastLeft: number;
  lastTop: number;
};

export function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function applySelectionChrome() {
  FabricObject.customProperties = [
    ...new Set([
      ...FabricObject.customProperties,
      "infinityKind",
      "infinityLocked",
      "infinityObjectId",
      "infinityFrameId",
      "infinityTargetWidth",
      "infinityTargetHeight",
      "infinityTargetLeft",
      "infinityTargetTop",
      "infinityFitMode",
      "infinitySkeleton",
      "infinityLayerRole",
      "infinityFrameBgSrc",
      "infinityFrameBgColor",
      "infinityImageFx",
      "infinityMediaSrc",
      "infinityMediaKind",
      "infinityGroupId",
      "infinityGenerationId",
      "infinityInsertKind",
      "infinityInsertSpec",
    ]),
  ];
  FabricObject.ownDefaults = {
    ...FabricObject.ownDefaults,
    borderColor: SELECTION_BLUE,
    cornerColor: "#ffffff",
    cornerStrokeColor: SELECTION_BLUE,
    cornerStyle: "rect",
    transparentCorners: false,
    borderOpacityWhenMoving: 0.55,
    borderScaleFactor: 1.5,
    cornerSize: 8,
    // Simple shapes skip the cache canvas; text and images turn it back on.
    objectCaching: false,
  };
}

export function starPoints(
  cx: number,
  cy: number,
  spikes: number,
  outer: number,
  inner: number,
) {
  const points: { x: number; y: number }[] = [];
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i += 1) {
    points.push({
      x: cx + Math.cos(rot) * outer,
      y: cy + Math.sin(rot) * outer,
    });
    rot += step;
    points.push({
      x: cx + Math.cos(rot) * inner,
      y: cy + Math.sin(rot) * inner,
    });
    rot += step;
  }
  return points;
}

export function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

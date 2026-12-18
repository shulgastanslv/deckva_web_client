import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";

export type SlideObjectMeta = FabricObject & {
  infinityKind?: string;
  infinityFrameId?: string;
  infinityLayerRole?: string;
  infinityObjectId?: string;
  name?: string;
  text?: string;
};

const SHARED_TEXT_ROLES = new Set(["brand"]);

export function slideRoleKey(obj: FabricObject | null | undefined): string | null {
  if (!obj) return null;
  if (isInfinityFrame(obj)) return "frame";
  const meta = obj as SlideObjectMeta;
  const role =
    typeof meta.infinityLayerRole === "string"
      ? meta.infinityLayerRole.trim()
      : "";
  if (role) return role;
  const name = typeof meta.name === "string" ? meta.name.trim() : "";
  if (name) return name;
  return null;
}

export function shouldCopyTextAcrossSlides(role: string): boolean {
  return SHARED_TEXT_ROLES.has(role);
}

export function frameIdOf(obj: FabricObject): string | null {
  if (isInfinityFrame(obj)) {
    const id = (obj as SlideObjectMeta).infinityObjectId;
    return typeof id === "string" && id.trim() ? id.trim() : null;
  }
  const frameId = (obj as SlideObjectMeta).infinityFrameId;
  return typeof frameId === "string" && frameId.trim() ? frameId.trim() : null;
}

function objectsWithRoleOnFrame(
  objects: readonly FabricObject[],
  frameId: string,
  role: string,
): FabricObject[] {
  return objects.filter(
    (item) => slideRoleKey(item) === role && frameIdOf(item) === frameId,
  );
}

/** Matching objects on other slides: same role, same order on the source frame. */
export function matchingObjectsAcrossSlides(
  objects: readonly FabricObject[],
  source: FabricObject,
): FabricObject[] {
  const role = slideRoleKey(source);
  if (!role) return [];
  if (role === "frame") {
    return objects.filter((item) => isInfinityFrame(item) && item !== source);
  }
  const sourceFrameId = frameIdOf(source);
  if (!sourceFrameId) return [];
  const onSource = objectsWithRoleOnFrame(objects, sourceFrameId, role);
  const index = onSource.indexOf(source);
  if (index < 0) return [];

  const byFrame = new Map<string, FabricObject[]>();
  for (const item of objects) {
    if (item === source) continue;
    if (slideRoleKey(item) !== role) continue;
    const destFrameId = frameIdOf(item);
    if (!destFrameId || destFrameId === sourceFrameId) continue;
    const list = byFrame.get(destFrameId) ?? [];
    list.push(item);
    byFrame.set(destFrameId, list);
  }

  const matches: FabricObject[] = [];
  for (const list of byFrame.values()) {
    const match = list[index] ?? (list.length === 1 && index === 0 ? list[0] : null);
    if (match) matches.push(match);
  }
  return matches;
}

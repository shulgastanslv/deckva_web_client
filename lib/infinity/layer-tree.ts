import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";

export type LayerKind =
  | "frame"
  | "text"
  | "image"
  | "video"
  | "audio"
  | "arrow"
  | "path"
  | "shape";

export type LayerNode = {
  index: number;
  label: string;
  kind: LayerKind;
  selected: boolean;
  previewUrl?: string;
  children?: LayerNode[];
  collapsed?: boolean;
};

type Meta = FabricObject & {
  infinityKind?: string;
  infinityMediaKind?: string;
  infinityObjectId?: string;
  infinityFrameId?: string;
  name?: string;
  text?: string;
  type?: string;
  getSrc?: () => string;
};

export function resolveLayerKind(obj: FabricObject): LayerKind {
  const meta = obj as Meta;
  if (isInfinityFrame(obj)) return "frame";
  if (meta.infinityKind === "arrow") return "arrow";
  if (meta.infinityKind === "video" || meta.infinityMediaKind === "video") {
    return "video";
  }
  if (meta.infinityKind === "audio" || meta.infinityMediaKind === "audio") {
    return "audio";
  }
  if (obj.type === "textbox" || obj.type === "i-text" || obj.type === "text") {
    return "text";
  }
  if (obj.type === "image") return "image";
  if (obj.type === "path") return "path";
  return "shape";
}

export function layerLabel(
  meta: {
    name?: string;
    text?: string;
    type?: string;
    infinityKind?: string;
  },
  kind: LayerKind,
  index: number,
  t: (key: string, values?: Record<string, string | number>) => string,
  frameOrdinal?: number,
) {
  if (kind === "frame") {
    if (typeof meta.name === "string" && meta.name && meta.name !== "frame") {
      return meta.name;
    }
    if (typeof frameOrdinal === "number") {
      return t("layerFrameN", { n: frameOrdinal });
    }
    return t("layerFrame");
  }
  if (kind === "text") {
    if (typeof meta.name === "string" && meta.name.trim()) {
      return meta.name.trim();
    }
    const text = String(meta.text ?? "").trim();
    return text ? text.slice(0, 28) : t("layerText");
  }
  if (kind === "arrow") return t("layerArrow");
  if (kind === "image") {
    if (typeof meta.name === "string" && meta.name && meta.name !== "frame") {
      return meta.name;
    }
    return t("layerImage");
  }
  if (kind === "video") {
    if (typeof meta.name === "string" && meta.name.trim()) return meta.name.trim();
    return t("layerVideo");
  }
  if (kind === "audio") {
    if (typeof meta.name === "string" && meta.name.trim()) return meta.name.trim();
    return t("layerAudio");
  }
  if (kind === "path") return t("layerPath");
  if (typeof meta.name === "string" && meta.name) return meta.name;
  if (meta.type === "rect") return t("layerRectangle");
  if (meta.type === "ellipse") return t("layerEllipse");
  return `${t("layerShape")} ${index + 1}`;
}

function previewFor(obj: FabricObject): string | undefined {
  if (obj.type !== "image") return undefined;
  const imageLike = obj as Meta;
  return typeof imageLike.getSrc === "function" ? imageLike.getSrc() : undefined;
}

/**
 * Build a Figma-like tree: frames as parents, soft-children nested under them.
 * Top-level order matches canvas stack (topmost first).
 */
export function buildLayerTree(
  objects: FabricObject[],
  active: FabricObject | FabricObject[] | undefined | null,
  t: (key: string, values?: Record<string, string | number>) => string,
): LayerNode[] {
  const selected = new Set(
    Array.isArray(active) ? active : active ? [active] : [],
  );
  const entries = objects.map((obj, index) => ({ obj, index }));
  const frames = entries.filter(({ obj }) => isInfinityFrame(obj));
  const frameIds = new Set(
    frames
      .map(({ obj }) => (obj as Meta).infinityObjectId)
      .filter((id): id is string => typeof id === "string" && Boolean(id)),
  );

  const childrenByFrame = new Map<string, typeof entries>();
  const orphans: typeof entries = [];

  for (const entry of entries) {
    if (isInfinityFrame(entry.obj)) continue;
    const frameId = (entry.obj as Meta).infinityFrameId;
    if (typeof frameId === "string" && frameIds.has(frameId)) {
      const list = childrenByFrame.get(frameId) ?? [];
      list.push(entry);
      childrenByFrame.set(frameId, list);
      continue;
    }
    orphans.push(entry);
  }

  const frameOrdinal = new Map<number, number>();
  frames.forEach(({ index }, i) => {
    frameOrdinal.set(index, i + 1);
  });

  const toNode = (
    entry: (typeof entries)[number],
    ordinal?: number,
  ): LayerNode => {
    const meta = entry.obj as Meta;
    const kind = resolveLayerKind(entry.obj);
    return {
      index: entry.index,
      kind,
      label: layerLabel(meta, kind, entry.index, t, ordinal),
      selected: selected.has(entry.obj),
      previewUrl: previewFor(entry.obj),
    };
  };

  // Paint order top → bottom for the panel (reverse of canvas array).
  const topLevel = [...entries].reverse();
  const nodes: LayerNode[] = [];
  const emittedFrames = new Set<string>();

  for (const entry of topLevel) {
    if (isInfinityFrame(entry.obj)) {
      const id = (entry.obj as Meta).infinityObjectId ?? "";
      if (id && emittedFrames.has(id)) continue;
      if (id) emittedFrames.add(id);
      const kids = (id ? childrenByFrame.get(id) : undefined) ?? [];
      // Children: topmost first within the frame.
      const childNodes = [...kids].reverse().map((child) => toNode(child));
      nodes.push({
        ...toNode(entry, frameOrdinal.get(entry.index)),
        children: childNodes,
      });
      continue;
    }

    const frameId = (entry.obj as Meta).infinityFrameId;
    if (typeof frameId === "string" && frameIds.has(frameId)) {
      // Nested under frame — skip at top level.
      continue;
    }
    nodes.push(toNode(entry));
  }

  // Keep orphans that somehow weren't visited (defensive).
  for (const entry of orphans) {
    if (nodes.some((n) => n.index === entry.index)) continue;
    if (nodes.some((n) => n.children?.some((c) => c.index === entry.index))) {
      continue;
    }
    nodes.push(toNode(entry));
  }

  return nodes;
}

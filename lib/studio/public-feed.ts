export const PUBLIC_PREVIEW_MAX_CHARS = 500_000;

export type PublicFeedKind = "asset" | "frame" | "element" | "canvas";

export type PublicWorkLayout = "single" | "elements" | "carousel" | "asset";

export type PublicWorkItem = {
  objectId: string | null;
  title: string;
  previewDataUrl: string;
  width: number | null;
  height: number | null;
};

export function feedKindFromLayout(layout: string): PublicFeedKind {
  if (layout === "asset") return "asset";
  if (layout === "carousel") return "canvas";
  return "element";
}

export function isPublicFeedKind(value: string): value is PublicFeedKind {
  return (
    value === "asset" ||
    value === "frame" ||
    value === "element" ||
    value === "canvas"
  );
}

export function parsePublicWorkItems(value: unknown): PublicWorkItem[] {
  if (!Array.isArray(value)) return [];
  const items: PublicWorkItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const preview =
      typeof row.previewDataUrl === "string" ? row.previewDataUrl : "";
    if (!preview) continue;
    items.push({
      objectId: typeof row.objectId === "string" ? row.objectId : null,
      title: typeof row.title === "string" ? row.title : "",
      previewDataUrl: preview,
      width: typeof row.width === "number" ? row.width : null,
      height: typeof row.height === "number" ? row.height : null,
    });
  }
  return items;
}

export function publicWorkPreviewSrc(id: string, index?: number): string {
  const base = `/api/studio/public-feed/work/${encodeURIComponent(id)}`;
  return typeof index === "number" ? `${base}?i=${index}` : base;
}

export const PUBLIC_PREVIEW_MAX_CHARS = 500_000;

export type PublicFeedKind = "asset" | "frame" | "element" | "canvas";

export type PublicWorkLayout = "single" | "elements" | "carousel" | "asset";

export type PublicWorkItem = {
  objectId: string | null;
  title: string;
  previewDataUrl: string;
  width: number | null;
  height: number | null;
  hidden?: boolean;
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
      hidden: row.hidden === true,
    });
  }
  return items;
}

export function visiblePublicWorkItems(items: PublicWorkItem[]): PublicWorkItem[] {
  return items.filter((item) => !item.hidden);
}

export function publicWorkSnapshot(items: PublicWorkItem[]) {
  const visible = visiblePublicWorkItems(items);
  const cover = visible[0] ?? items[0] ?? null;
  return {
    coverDataUrl: cover?.previewDataUrl ?? "",
    width: cover?.width ?? null,
    height: cover?.height ?? null,
    itemCount: Math.max(1, visible.length),
    objectIds: items
      .map((item) => item.objectId)
      .filter((id): id is string => Boolean(id)),
    items,
  };
}

export function publicWorkPreviewSrc(
  id: string,
  index?: number,
  options?: { all?: boolean; version?: string | null },
): string {
  const base = `/api/studio/public-feed/work/${encodeURIComponent(id)}`;
  const params = new URLSearchParams();
  if (typeof index === "number") params.set("i", String(index));
  if (options?.all) params.set("all", "1");
  if (options?.version) params.set("v", options.version);
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

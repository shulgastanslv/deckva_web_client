export const PUBLIC_PREVIEW_MAX_CHARS = 500_000;
export const PUBLIC_VIDEO_MAX_CHARS = 8_000_000;

export type PublicFeedKind = "asset" | "frame" | "element" | "canvas" | "video";

export type PublicWorkLayout =
  | "single"
  | "elements"
  | "carousel"
  | "asset"
  | "video";

export type PublicWorkItem = {
  objectId: string | null;
  title: string;
  previewDataUrl: string;
  mediaDataUrl?: string | null;
  width: number | null;
  height: number | null;
  hidden?: boolean;
};

const VIDEO_DATA_URL =
  /^data:video\/(webm|mp4|quicktime)(;[^,]*)?;base64,/i;

export function isPublicVideoDataUrl(value: string): boolean {
  return VIDEO_DATA_URL.test(value.trim());
}

export function feedKindFromLayout(layout: string): PublicFeedKind {
  if (layout === "asset") return "asset";
  if (layout === "carousel") return "canvas";
  if (layout === "video") return "video";
  return "element";
}

export function isPublicFeedKind(value: string): value is PublicFeedKind {
  return (
    value === "asset" ||
    value === "frame" ||
    value === "element" ||
    value === "canvas" ||
    value === "video"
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
    const media =
      typeof row.mediaDataUrl === "string" && isPublicVideoDataUrl(row.mediaDataUrl)
        ? row.mediaDataUrl
        : null;
    items.push({
      objectId: typeof row.objectId === "string" ? row.objectId : null,
      title: typeof row.title === "string" ? row.title : "",
      previewDataUrl: preview,
      mediaDataUrl: media,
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
  options?: { all?: boolean; version?: string | null; clip?: boolean },
): string {
  const base = `/api/studio/public-feed/work/${encodeURIComponent(id)}`;
  const params = new URLSearchParams();
  if (typeof index === "number") params.set("i", String(index));
  if (options?.all) params.set("all", "1");
  if (options?.clip) params.set("clip", "1");
  if (options?.version) params.set("v", options.version);
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function publicWorkMediaSrcs(
  id: string,
  count: number,
  options?: { all?: boolean; version?: string | null },
): string[] {
  return Array.from({ length: Math.max(1, count) }, (_, index) =>
    publicWorkPreviewSrc(id, index, { ...options, clip: true }),
  );
}

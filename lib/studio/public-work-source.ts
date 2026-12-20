import {
  MEDIA_ASSET_MAX_BYTES,
  MEDIA_ASSET_MAX_DATA_URL,
} from "@/lib/assets/media-asset-schema";
import { prisma } from "@/lib/prisma";
import {
  isPublicFeedKind,
  parsePublicWorkItems,
  publicWorkMediaSrcs,
  publicWorkPreviewSrc,
  visiblePublicWorkItems,
  type PublicFeedKind,
  type PublicWorkLayout,
} from "@/lib/studio/public-feed";

const RASTER_DATA_URL =
  /^data:image\/(png|jpe?g|webp|gif);base64,/i;

export type PublicWorkSource = {
  kind: PublicFeedKind;
  layout: PublicWorkLayout;
  id: string;
  title: string;
  description: string | null;
  previewSrc: string;
  itemPreviewSrcs: string[];
  mediaSrc?: string;
  itemMediaSrcs?: string[];
  itemCount: number;
  slideHidden: boolean[];
  dataUrl: string | null;
  itemDataUrls: string[];
  width: number | null;
  height: number | null;
  authorId: string;
  authorName: string | null;
  authorImage: string | null;
  canvasId: string | null;
  details: string | null;
  style: string | null;
  ownedByViewer: boolean;
};

function toLayout(value: string): PublicWorkLayout {
  if (
    value === "elements" ||
    value === "carousel" ||
    value === "asset" ||
    value === "single" ||
    value === "video"
  ) {
    return value;
  }
  return "single";
}

async function fetchRemoteImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    const mime = (response.headers.get("content-type") ?? "")
      .split(";")[0]
      ?.trim()
      .toLowerCase();
    if (!mime || !/^image\/(png|jpe?g|webp|gif)$/.test(mime)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MEDIA_ASSET_MAX_BYTES) return null;
    const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;
    if (dataUrl.length > MEDIA_ASSET_MAX_DATA_URL) return null;
    return dataUrl;
  } catch {
    return null;
  }
}

export async function rasterDataUrlFromSrc(
  src: string | null | undefined,
): Promise<string | null> {
  const value = src?.trim();
  if (!value) return null;
  if (RASTER_DATA_URL.test(value)) {
    if (value.length > MEDIA_ASSET_MAX_DATA_URL) return null;
    return value;
  }
  if (/^https?:\/\//i.test(value)) {
    return fetchRemoteImageAsDataUrl(value);
  }
  return null;
}

export async function loadPublicWorkSource(
  kind: PublicFeedKind,
  id: string,
  viewerId: string,
): Promise<PublicWorkSource | null> {
  const row = await prisma.publicWork.findFirst({
    where: {
      OR: [{ id }, { assetId: id }],
      AND: [
        { OR: [{ canvasId: null }, { canvas: { trashedAt: null } }] },
        {
          OR: [
            { userId: viewerId },
            { moderationStatus: "APPROVED", removedAt: null },
          ],
        },
      ],
    },
    select: {
      id: true,
      kind: true,
      layout: true,
      title: true,
      description: true,
      details: true,
      style: true,
      coverDataUrl: true,
      items: true,
      itemCount: true,
      width: true,
      height: true,
      canvasId: true,
      updatedAt: true,
      userId: true,
      user: { select: { name: true, image: true } },
    },
  });
  if (!row) return null;
  const rowKind = isPublicFeedKind(row.kind) ? row.kind : kind;
  const items = parsePublicWorkItems(row.items);
  const owned = row.userId === viewerId;
  const shown = owned ? items : visiblePublicWorkItems(items);
  const slides = shown.length > 0 ? shown : items.slice(0, 1);
  const version = row.updatedAt.toISOString();
  const count = Math.max(1, slides.length);
  return {
    kind: rowKind,
    layout: toLayout(row.layout),
    id: row.id,
    title: row.title,
    description: row.description,
    previewSrc: publicWorkPreviewSrc(row.id, undefined, { version }),
    itemPreviewSrcs: Array.from({ length: count }, (_, index) =>
      publicWorkPreviewSrc(row.id, index, { all: owned, version }),
    ),
    mediaSrc:
      rowKind === "video"
        ? publicWorkPreviewSrc(row.id, undefined, {
            all: owned,
            clip: true,
            version,
          })
        : undefined,
    itemMediaSrcs:
      rowKind === "video"
        ? publicWorkMediaSrcs(row.id, count, { all: owned, version })
        : undefined,
    itemCount: count,
    slideHidden: slides.map((item) => item.hidden === true),
    dataUrl: await rasterDataUrlFromSrc(row.coverDataUrl),
    itemDataUrls: slides.map((item) => item.previewDataUrl),
    width: row.width,
    height: row.height,
    authorId: row.userId,
    authorName: row.user.name,
    authorImage: row.user.image,
    canvasId: row.canvasId,
    details: row.details,
    style: row.style,
    ownedByViewer: row.userId === viewerId,
  };
}

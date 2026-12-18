import {
  MEDIA_ASSET_MAX_BYTES,
  MEDIA_ASSET_MAX_DATA_URL,
} from "@/lib/assets/media-asset-schema";
import { extractCanvasThumbnailUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";
import type { PublicFeedKind } from "@/lib/studio/public-feed";

const RASTER_DATA_URL =
  /^data:image\/(png|jpe?g|webp|gif);base64,/i;

export type PublicWorkSource = {
  kind: PublicFeedKind;
  id: string;
  title: string;
  previewSrc: string;
  dataUrl: string | null;
  width: number | null;
  height: number | null;
  authorId: string;
  authorName: string | null;
  authorImage: string | null;
  canvasId: string | null;
  ownedByViewer: boolean;
};

function previewSrcFor(kind: PublicFeedKind, id: string) {
  if (kind === "asset") {
    return `/api/studio/public-feed/asset/${encodeURIComponent(id)}`;
  }
  if (kind === "canvas") {
    return `/api/studio/canvas/${encodeURIComponent(id)}/thumb`;
  }
  return `/api/studio/public-feed/item/${encodeURIComponent(id)}`;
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

/** Turn a stored preview into a raster data URL the asset library accepts. */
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
  if (kind === "asset") {
    const row = await prisma.mediaAsset.findFirst({
      where: { id, isPublic: true },
      select: {
        id: true,
        name: true,
        dataUrl: true,
        width: true,
        height: true,
        userId: true,
        user: { select: { name: true, image: true } },
      },
    });
    if (!row) return null;
    return {
      kind,
      id: row.id,
      title: row.name,
      previewSrc: previewSrcFor(kind, row.id),
      dataUrl: await rasterDataUrlFromSrc(row.dataUrl),
      width: row.width,
      height: row.height,
      authorId: row.userId,
      authorName: row.user.name,
      authorImage: row.user.image,
      canvasId: null,
      ownedByViewer: row.userId === viewerId,
    };
  }

  if (kind === "canvas") {
    const row = await prisma.canvas.findFirst({
      where: { id, isPublic: true, trashedAt: null },
      select: {
        id: true,
        title: true,
        canvasJSON: true,
        userId: true,
        user: { select: { name: true, image: true } },
      },
    });
    if (!row) return null;
    const thumb = extractCanvasThumbnailUrl(row.canvasJSON);
    return {
      kind,
      id: row.id,
      title: row.title,
      previewSrc: previewSrcFor(kind, row.id),
      dataUrl: await rasterDataUrlFromSrc(thumb),
      width: null,
      height: null,
      authorId: row.userId,
      authorName: row.user.name,
      authorImage: row.user.image,
      canvasId: row.id,
      ownedByViewer: row.userId === viewerId,
    };
  }

  const row = await prisma.publicCanvasItem.findFirst({
    where: {
      id,
      kind: kind === "frame" ? "frame" : "element",
      canvas: { trashedAt: null },
    },
    select: {
      id: true,
      title: true,
      previewDataUrl: true,
      width: true,
      height: true,
      canvasId: true,
      userId: true,
      user: { select: { name: true, image: true } },
    },
  });
  if (!row) return null;
  return {
    kind,
    id: row.id,
    title: row.title,
    previewSrc: previewSrcFor(kind, row.id),
    dataUrl: await rasterDataUrlFromSrc(row.previewDataUrl),
    width: row.width,
    height: row.height,
    authorId: row.userId,
    authorName: row.user.name,
    authorImage: row.user.image,
    canvasId: row.canvasId,
    ownedByViewer: row.userId === viewerId,
  };
}

"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import { CacheTag } from "@/lib/keys";
import { publicFeedListSchema } from "@/schemas/actions";
import { touchStudioCache } from "@/lib/server/revalidate";

import { requireUserId } from "@/lib/auth/session";
import { MEDIA_ASSET_MAX_PER_USER } from "@/lib/assets/media-asset-schema";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { getAppSettings } from "@/lib/admin/settings";
import {
  isPublicFeedKind,
  parsePublicWorkItems,
  publicWorkPreviewSrc,
  publicWorkSnapshot,
  visiblePublicWorkItems,
  type PublicFeedKind,
  type PublicWorkItem,
  type PublicWorkLayout,
} from "@/lib/studio/public-feed";
import {
  listCanvasFramePreviews,
  rasterPreviewFromFrame,
} from "@/lib/studio/public-work-frames";
import {
  loadPublicWorkSource,
  rasterDataUrlFromSrc,
} from "@/lib/studio/public-work-source";

export type { PublicFeedKind };

export type PublicFeedItem = {
  id: string;
  kind: PublicFeedKind;
  layout: PublicWorkLayout;
  title: string;
  description: string | null;
  previewSrc: string;
  itemPreviewSrcs: string[];
  itemCount: number;
  slideHidden?: boolean[];
  width: number | null;
  height: number | null;
  authorId: string;
  authorName: string | null;
  authorImage: string | null;
  createdAt: string;
  updatedAt?: string;
  canvasId?: string | null;
  details?: string | null;
  ownedByViewer?: boolean;
};

const previewSchema = z
  .string()
  .min(32)
  .max(14_200_000)
  .refine(
    (value) => /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value),
    "Invalid preview",
  );

const workItemSchema = z.object({
  objectId: z.string().trim().min(1).max(120).nullable(),
  title: z.string().trim().min(1).max(160),
  previewDataUrl: previewSchema,
  width: z.number().int().positive().max(10_000).nullable().optional(),
  height: z.number().int().positive().max(10_000).nullable().optional(),
});

const publishPublicWorkSchema = z.object({
  canvasId: z.string().trim().min(1).nullable().optional(),
  assetId: z.string().trim().min(1).nullable().optional(),
  layout: z.enum(["single", "elements", "carousel", "asset"]),
  kind: z.enum(["asset", "frame", "element", "canvas"]),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).nullable().optional(),
  details: z.string().trim().max(2000).nullable().optional(),
  items: z.array(workItemSchema).min(1).max(40),
});

const publicWorkKeySchema = z.object({
  kind: z.enum(["asset", "frame", "element", "canvas"]),
  id: z.string().trim().min(1).max(80),
  index: z.number().int().min(0).max(39).optional(),
});

const canvasObjectsSchema = z.object({
  canvasId: z.string().trim().min(1),
  objectIds: z.array(z.string().trim().min(1).max(120)).max(80),
  carousel: z.boolean().optional(),
});

function toLayout(value: string): PublicWorkLayout {
  if (
    value === "elements" ||
    value === "carousel" ||
    value === "asset" ||
    value === "single"
  ) {
    return value;
  }
  return "single";
}

function mapFeedItem(
  row: {
    id: string;
    kind: string;
    layout: string;
    title: string;
    description: string | null;
    width: number | null;
    height: number | null;
    itemCount: number;
    canvasId: string | null;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    user: { name: string | null; image: string | null };
  },
  viewerId?: string | null,
): PublicFeedItem {
  const kind = isPublicFeedKind(row.kind) ? row.kind : "element";
  const count = Math.max(1, row.itemCount);
  const version = row.updatedAt.toISOString();
  return {
    id: row.id,
    kind,
    layout: toLayout(row.layout),
    title: row.title,
    description: row.description,
    previewSrc: publicWorkPreviewSrc(row.id, undefined, { version }),
    itemPreviewSrcs: Array.from({ length: count }, (_, index) =>
      publicWorkPreviewSrc(row.id, index, { version }),
    ),
    itemCount: count,
    width: row.width,
    height: row.height,
    authorId: row.userId,
    authorName: row.user.name,
    authorImage: row.user.image,
    createdAt: row.createdAt.toISOString(),
    updatedAt: version,
    canvasId: row.canvasId,
    ownedByViewer: Boolean(viewerId && row.userId === viewerId),
  };
}

function sameObjectIds(left: string[], right: string[]) {
  if (left.length !== right.length) return false;
  const set = new Set(left);
  return right.every((id) => set.has(id));
}

async function findExistingPublicWork(
  userId: string,
  input: {
    canvasId: string | null;
    assetId: string | null;
    layout: string;
    objectIds: string[];
  },
) {
  if (input.assetId) {
    return prisma.publicWork.findFirst({
      where: { userId, assetId: input.assetId },
      select: { id: true, title: true, description: true, details: true },
    });
  }
  if (!input.canvasId) return null;
  if (input.layout === "carousel" || input.layout === "elements") {
    return prisma.publicWork.findFirst({
      where: { userId, canvasId: input.canvasId, layout: input.layout },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, description: true, details: true },
    });
  }
  const rows = await prisma.publicWork.findMany({
    where: { userId, canvasId: input.canvasId, layout: input.layout },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      details: true,
      objectIds: true,
    },
  });
  return (
    rows.find((row) => sameObjectIds(row.objectIds, input.objectIds)) ?? null
  );
}

const feedSelect = {
  id: true,
  kind: true,
  layout: true,
  title: true,
  description: true,
  width: true,
  height: true,
  itemCount: true,
  canvasId: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
  user: { select: { name: true, image: true } },
} as const;

export async function listPublicFeed(input?: {
  take?: number;
  cursor?: string;
  kind?: PublicFeedKind;
  mine?: boolean;
}): Promise<ActionResult<{ items: PublicFeedItem[]; nextCursor: string | null }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = publicFeedListSchema.safeParse(input ?? {});
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const take = parsed.data.take;
    const rows = await prisma.publicWork.findMany({
      where: {
        AND: [
          { OR: [{ canvasId: null }, { canvas: { trashedAt: null } }] },
          parsed.data.kind ? { kind: parsed.data.kind } : {},
          parsed.data.mine
            ? { userId }
            : { moderationStatus: "APPROVED", removedAt: null },
        ],
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: take + 1,
      ...(parsed.data.cursor
        ? { cursor: { id: parsed.data.cursor }, skip: 1 }
        : {}),
      select: feedSelect,
    });

    const hasMore = rows.length > take;
    const page = hasMore ? rows.slice(0, take) : rows;
    return {
      success: true,
      items: page.map((row) => mapFeedItem(row, userId)),
      nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
    };
  } catch (err) {
    console.error("listPublicFeed error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function listCanvasPublishedObjectIds(input: {
  canvasId: string;
}): Promise<ActionResult<{ objectIds: string[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = z
      .object({ canvasId: z.string().trim().min(1) })
      .safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const rows = await prisma.publicWork.findMany({
      where: { userId, canvasId: parsed.data.canvasId },
      select: { objectIds: true },
    });
    return {
      success: true,
      objectIds: [...new Set(rows.flatMap((row) => row.objectIds))],
    };
  } catch (err) {
    console.error("listCanvasPublishedObjectIds error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function getCanvasItemPublicState(
  input: z.infer<typeof canvasObjectsSchema>,
): Promise<ActionResult<{ isPublic: boolean }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasObjectsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    if (parsed.data.objectIds.length === 0) {
      return { success: true, isPublic: false };
    }
    const rows = await prisma.publicWork.findMany({
      where: { userId, canvasId: parsed.data.canvasId },
      select: { objectIds: true, layout: true },
    });
    const published = new Set(rows.flatMap((row) => row.objectIds));
    const isPublic = parsed.data.objectIds.every((id) => published.has(id));
    return { success: true, isPublic };
  } catch (err) {
    console.error("getCanvasItemPublicState error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function publishPublicWork(
  input: z.infer<typeof publishPublicWorkSchema>,
): Promise<ActionResult<{ id: string }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publishPublicWorkSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const canvasId = parsed.data.canvasId ?? null;
    const assetId = parsed.data.assetId ?? null;
    if (canvasId) {
      const canvas = await prisma.canvas.findFirst({
        where: { id: canvasId, userId, trashedAt: null },
        select: { id: true },
      });
      if (!canvas) {
        return { success: false, error: messages.errors.canvasNotFound };
      }
    }
    if (assetId) {
      const asset = await prisma.mediaAsset.findFirst({
        where: { id: assetId, userId },
        select: { id: true },
      });
      if (!asset) {
        return { success: false, error: messages.errors.generic };
      }
    }

    const items = parsed.data.items.map((item) => ({
      objectId: item.objectId,
      title: item.title,
      previewDataUrl: item.previewDataUrl,
      width: item.width ?? null,
      height: item.height ?? null,
    }));
    const objectIds = items
      .map((item) => item.objectId)
      .filter((id): id is string => Boolean(id));
    const cover = items[0]!;
    const payload = {
      layout: parsed.data.layout,
      kind: parsed.data.kind,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      details: parsed.data.details ?? null,
      coverDataUrl: cover.previewDataUrl,
      width: cover.width,
      height: cover.height,
      itemCount: items.length,
      objectIds,
      items,
    };
    const existing = await findExistingPublicWork(userId, {
      canvasId,
      assetId,
      layout: parsed.data.layout,
      objectIds,
    });

    const row = existing
      ? await prisma.publicWork.update({
          where: { id: existing.id },
          data: payload,
          select: { id: true },
        })
      : await prisma.publicWork.create({
          data: {
            userId,
            canvasId,
            assetId,
            ...payload,
            moderationStatus: (await getAppSettings()).galleryRequireModeration
              ? "PENDING"
              : "APPROVED",
          },
          select: { id: true },
        });

    if (canvasId && parsed.data.layout === "carousel") {
      await prisma.publicWork.deleteMany({
        where: {
          userId,
          canvasId,
          layout: "carousel",
          id: { not: row.id },
        },
      });
    }

    if (canvasId && parsed.data.layout === "carousel") {
      await prisma.canvas.updateMany({
        where: { id: canvasId, userId },
        data: { isPublic: true },
      });
    }

    touchStudioCache(CacheTag.publicFeed);
    return { success: true, id: row.id };
  } catch (err) {
    console.error("publishPublicWork error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function unpublishCanvasObjects(
  input: z.infer<typeof canvasObjectsSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasObjectsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const rows = await prisma.publicWork.findMany({
      where: { userId, canvasId: parsed.data.canvasId },
      select: { id: true, objectIds: true, layout: true },
    });
    const drop = new Set(parsed.data.objectIds);
    const ids = rows
      .filter((row) => {
        if (parsed.data.carousel) return row.layout === "carousel";
        if (row.layout === "carousel") return false;
        return row.objectIds.some((id) => drop.has(id));
      })
      .map((row) => row.id);
    if (ids.length > 0) {
      await prisma.publicWork.deleteMany({ where: { id: { in: ids }, userId } });
    }
    if (parsed.data.carousel) {
      await prisma.canvas.updateMany({
        where: { id: parsed.data.canvasId, userId },
        data: { isPublic: false },
      });
    }
    touchStudioCache(CacheTag.publicFeed);
    return { success: true };
  } catch (err) {
    console.error("unpublishCanvasObjects error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function unpublishAssetWork(
  assetId: string,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    await prisma.publicWork.deleteMany({
      where: { userId, assetId },
    });
    touchStudioCache(CacheTag.publicFeed);
    return { success: true };
  } catch (err) {
    console.error("unpublishAssetWork error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const setCanvasPublicSchema = z.object({
  canvasId: z.string().trim().min(1),
  isPublic: z.boolean(),
});

export async function setCanvasPublic(
  input: z.infer<typeof setCanvasPublicSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = setCanvasPublicSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const updated = await prisma.canvas.updateMany({
      where: { id: parsed.data.canvasId, userId, trashedAt: null },
      data: { isPublic: parsed.data.isPublic },
    });
    if (updated.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }
    if (!parsed.data.isPublic) {
      await prisma.publicWork.deleteMany({
        where: {
          userId,
          canvasId: parsed.data.canvasId,
          layout: "carousel",
        },
      });
    }
    touchStudioCache(CacheTag.publicFeed, CacheTag.canvases);
    return { success: true };
  } catch (err) {
    console.error("setCanvasPublic error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const publicCanvasSlidesSchema = z.object({
  canvasId: z.string().trim().min(1),
});

export async function listPublicCanvasSlides(
  input: z.infer<typeof publicCanvasSlidesSchema>,
): Promise<
  ActionResult<{
    slides: Array<{
      id: string;
      kind: "frame" | "element";
      title: string;
      previewSrc: string;
      width: number | null;
      height: number | null;
    }>;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publicCanvasSlidesSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const work = await prisma.publicWork.findFirst({
      where: {
        canvasId: parsed.data.canvasId,
        OR: [{ userId }, { canvas: { trashedAt: null } }],
      },
      orderBy: { createdAt: "desc" },
      select: { id: true, kind: true, items: true, userId: true },
    });
    if (!work) {
      return { success: true, slides: [] };
    }
    const owned = work.userId === userId;
    const items = parsePublicWorkItems(work.items);
    const shown = owned ? items : visiblePublicWorkItems(items);
    return {
      success: true,
      slides: shown.map((item, index) => ({
        id: `${work.id}:${index}`,
        kind: work.kind === "frame" ? ("frame" as const) : ("element" as const),
        title: item.title,
        previewSrc: publicWorkPreviewSrc(work.id, index, { all: owned }),
        width: item.width,
        height: item.height,
      })),
    };
  } catch (err) {
    console.error("listPublicCanvasSlides error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function getPublicFeedItem(
  input: z.infer<typeof publicWorkKeySchema>,
): Promise<
  ActionResult<{
    item: PublicFeedItem & {
      canvasId: string | null;
      details: string | null;
      ownedByViewer: boolean;
    };
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publicWorkKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const source = await loadPublicWorkSource(
      parsed.data.kind,
      parsed.data.id,
      userId,
    );
    if (!source) {
      return { success: false, error: messages.errors.generic };
    }
    return {
      success: true,
      item: {
        id: source.id,
        kind: source.kind,
        layout: source.layout,
        title: source.title,
        description: source.description,
        previewSrc: source.previewSrc,
        itemPreviewSrcs: source.itemPreviewSrcs,
        itemCount: source.itemCount,
        slideHidden: source.slideHidden,
        width: source.width,
        height: source.height,
        authorId: source.authorId,
        authorName: source.authorName,
        authorImage: source.authorImage,
        createdAt: new Date().toISOString(),
        canvasId: source.canvasId,
        details: source.details,
        ownedByViewer: source.ownedByViewer,
      },
    };
  } catch (err) {
    console.error("getPublicFeedItem error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function copyPublicWorkAsReference(
  input: z.infer<typeof publicWorkKeySchema>,
): Promise<ActionResult<{ assetId: string | null }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publicWorkKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const source = await loadPublicWorkSource(
      parsed.data.kind,
      parsed.data.id,
      userId,
    );
    if (!source) {
      return { success: false, error: messages.errors.generic };
    }
    const selected =
      typeof parsed.data.index === "number"
        ? (source.itemDataUrls[parsed.data.index] ?? source.dataUrl)
        : source.dataUrl;
    if (!selected) {
      return { success: true, assetId: null };
    }

    const count = await prisma.mediaAsset.count({ where: { userId } });
    if (count >= MEDIA_ASSET_MAX_PER_USER) {
      return { success: true, assetId: null };
    }

    const mimeFromData =
      selected.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
      "image/jpeg";
    const row = await prisma.mediaAsset.create({
      data: {
        userId,
        name: `${source.title}`.slice(0, 240) || "Reference",
        dataUrl: selected,
        mimeType: mimeFromData.toLowerCase(),
        width: source.width,
        height: source.height,
        tags: ["reference"],
      },
      select: { id: true },
    });

    touchStudioCache(CacheTag.assets);
    return { success: true, assetId: row.id };
  } catch (err) {
    console.error("copyPublicWorkAsReference error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function copyPublicWorkSlidesAsReferences(
  input: z.infer<typeof publicWorkKeySchema>,
): Promise<ActionResult<{ assetIds: string[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publicWorkKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const source = await loadPublicWorkSource(
      parsed.data.kind,
      parsed.data.id,
      userId,
    );
    if (!source) {
      return { success: false, error: messages.errors.generic };
    }

    const slides = (
      source.itemDataUrls.length > 0
        ? source.itemDataUrls
        : source.dataUrl
          ? [source.dataUrl]
          : []
    )
      .map((url) => url?.trim() ?? "")
      .filter((url) => url.startsWith("data:image/"))
      .slice(0, 6);
    if (slides.length === 0) {
      return { success: true, assetIds: [] };
    }

    const existing = await prisma.mediaAsset.count({ where: { userId } });
    let slots = Math.max(0, MEDIA_ASSET_MAX_PER_USER - existing);
    const assetIds: string[] = [];
    for (const [index, dataUrl] of slides.entries()) {
      if (slots <= 0 || assetIds.length >= 6) break;
      const mimeFromData =
        dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
        "image/jpeg";
      const row = await prisma.mediaAsset.create({
        data: {
          userId,
          name: `${source.title} · ${index + 1}`.slice(0, 240) || "Reference",
          dataUrl,
          mimeType: mimeFromData.toLowerCase(),
          width: source.width,
          height: source.height,
          tags: ["reference"],
        },
        select: { id: true },
      });
      assetIds.push(row.id);
      slots -= 1;
    }

    touchStudioCache(CacheTag.assets);
    return { success: true, assetIds };
  } catch (err) {
    console.error("copyPublicWorkSlidesAsReferences error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function savePublicWorkToLibrary(
  input: z.infer<typeof publicWorkKeySchema>,
): Promise<ActionResult<{ saved: number }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signInToSave };
    const parsed = publicWorkKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const source = await loadPublicWorkSource(
      parsed.data.kind,
      parsed.data.id,
      userId,
    );
    if (!source) {
      return { success: false, error: messages.errors.generic };
    }

    const slides =
      source.itemDataUrls.length > 0
        ? source.itemDataUrls
        : source.dataUrl
          ? [source.dataUrl]
          : [];
    if (slides.length === 0) {
      return { success: false, error: messages.errors.generic };
    }

    const existing = await prisma.mediaAsset.count({ where: { userId } });
    const room = Math.max(0, MEDIA_ASSET_MAX_PER_USER - existing);
    if (room === 0) {
      return { success: false, error: messages.errors.generic };
    }

    let saved = 0;
    for (const [index, src] of slides.entries()) {
      if (saved >= room) break;
      const dataUrl = await rasterDataUrlFromSrc(src);
      if (!dataUrl) continue;
      const mimeFromData =
        dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
        "image/png";
      const suffix =
        slides.length > 1 ? ` ${String(index + 1).padStart(2, "0")}` : "";
      await prisma.mediaAsset.create({
        data: {
          userId,
          name: `${source.title}${suffix}`.slice(0, 240) || "Public work",
          dataUrl,
          mimeType: mimeFromData.toLowerCase(),
          width: source.width,
          height: source.height,
          tags: ["saved"],
        },
      });
      saved += 1;
    }

    if (saved === 0) {
      return { success: false, error: messages.errors.generic };
    }

    touchStudioCache(CacheTag.assets);
    return { success: true, saved };
  } catch (err) {
    console.error("savePublicWorkToLibrary error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function syncAssetPublicWork(input: {
  userId: string;
  assetId: string;
  isPublic: boolean;
  title: string;
  dataUrl: string;
  width: number | null;
  height: number | null;
}): Promise<void> {
  if (!input.isPublic) {
    await prisma.publicWork.deleteMany({
      where: { userId: input.userId, assetId: input.assetId },
    });
    return;
  }
  const existing = await prisma.publicWork.findFirst({
    where: { userId: input.userId, assetId: input.assetId },
    select: { id: true },
  });
  const items = [
    {
      objectId: null,
      title: input.title,
      previewDataUrl: input.dataUrl,
      width: input.width,
      height: input.height,
    },
  ];
  if (existing) {
    await prisma.publicWork.update({
      where: { id: existing.id },
      data: {
        title: input.title,
        coverDataUrl: input.dataUrl,
        width: input.width,
        height: input.height,
        items,
      },
    });
    return;
  }
  await prisma.publicWork.create({
    data: {
      userId: input.userId,
      assetId: input.assetId,
      layout: "asset",
      kind: "asset",
      title: input.title,
      coverDataUrl: input.dataUrl,
      width: input.width,
      height: input.height,
      itemCount: 1,
      objectIds: [],
      items,
    },
  });
}

const ownPublishedWorkSchema = z.object({
  canvasId: z.string().trim().min(1).nullable().optional(),
  assetId: z.string().trim().min(1).nullable().optional(),
  layout: z.enum(["single", "elements", "carousel", "asset"]),
  objectIds: z.array(z.string().trim().min(1).max(120)).max(80),
});

export async function findOwnPublishedWork(
  input: z.infer<typeof ownPublishedWorkSchema>,
): Promise<
  ActionResult<{
    work: {
      id: string;
      title: string;
      description: string | null;
      details: string | null;
    } | null;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ownPublishedWorkSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const work = await findExistingPublicWork(userId, {
      canvasId: parsed.data.canvasId ?? null,
      assetId: parsed.data.assetId ?? null,
      layout: parsed.data.layout,
      objectIds: parsed.data.objectIds,
    });
    return { success: true, work };
  } catch (err) {
    console.error("findOwnPublishedWork error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const updatePublicWorkSchema = z.object({
  kind: z.enum(["asset", "frame", "element", "canvas"]),
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).nullable().optional(),
  details: z.string().trim().max(2000).nullable().optional(),
});

export async function updatePublicWork(
  input: z.infer<typeof updatePublicWorkSchema>,
): Promise<ActionResult<{ title: string; description: string | null; details: string | null }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = updatePublicWorkSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const existing = await prisma.publicWork.findFirst({
      where: { id: parsed.data.id, userId },
      select: { id: true, assetId: true },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }
    const row = await prisma.publicWork.update({
      where: { id: existing.id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        details: parsed.data.details ?? null,
      },
      select: { title: true, description: true, details: true },
    });
    if (existing.assetId) {
      await prisma.mediaAsset.updateMany({
        where: { id: existing.assetId, userId },
        data: { name: parsed.data.title },
      });
      touchStudioCache(CacheTag.assets);
    }
    touchStudioCache(CacheTag.publicFeed);
    return { success: true, ...row };
  } catch (err) {
    console.error("updatePublicWork error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function unpublishPublicWork(
  input: z.infer<typeof publicWorkKeySchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publicWorkKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const existing = await prisma.publicWork.findFirst({
      where: { id: parsed.data.id, userId },
      select: { id: true, canvasId: true, assetId: true, layout: true },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }
    await prisma.publicWork.delete({ where: { id: existing.id } });
    if (existing.assetId) {
      await prisma.mediaAsset.updateMany({
        where: { id: existing.assetId, userId },
        data: { isPublic: false },
      });
      touchStudioCache(CacheTag.assets);
    }
    if (existing.layout === "carousel" && existing.canvasId) {
      await prisma.canvas.updateMany({
        where: { id: existing.canvasId, userId },
        data: { isPublic: false },
      });
      touchStudioCache(CacheTag.canvases);
    }
    touchStudioCache(CacheTag.publicFeed);
    return { success: true };
  } catch (err) {
    console.error("unpublishPublicWork error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const ownCarouselPublishSchema = z.object({
  canvasId: z.string().trim().min(1),
});

export async function getOwnCarouselPublishState(
  input: z.infer<typeof ownCarouselPublishSchema>,
): Promise<
  ActionResult<{
    work: {
      id: string;
      title: string;
      description: string | null;
      details: string | null;
      updatedAt: string;
    } | null;
    canvasUpdatedAt: string | null;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ownCarouselPublishSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const [work, canvas] = await Promise.all([
      prisma.publicWork.findFirst({
        where: {
          userId,
          canvasId: parsed.data.canvasId,
          layout: "carousel",
        },
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          details: true,
          updatedAt: true,
        },
      }),
      prisma.canvas.findFirst({
        where: { id: parsed.data.canvasId, userId, trashedAt: null },
        select: { updatedAt: true },
      }),
    ]);
    return {
      success: true,
      work: work
        ? {
            id: work.id,
            title: work.title,
            description: work.description,
            details: work.details,
            updatedAt: work.updatedAt.toISOString(),
          }
        : null,
      canvasUpdatedAt: canvas?.updatedAt.toISOString() ?? null,
    };
  } catch (err) {
    console.error("getOwnCarouselPublishState error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const ownWorkIdSchema = z.object({
  id: z.string().trim().min(1).max(80),
});

const ownSlideIndexSchema = ownWorkIdSchema.extend({
  index: z.number().int().min(0).max(39),
});

async function loadOwnedCarouselWork(userId: string, id: string) {
  return prisma.publicWork.findFirst({
    where: { id, userId, layout: "carousel" },
    select: {
      id: true,
      kind: true,
      title: true,
      items: true,
      canvasId: true,
    },
  });
}

async function ownedFeedItem(userId: string, id: string, kind: string) {
  const source = await loadPublicWorkSource(
    isPublicFeedKind(kind) ? kind : "canvas",
    id,
    userId,
  );
  if (!source) return null;
  return {
    id: source.id,
    kind: source.kind,
    layout: source.layout,
    title: source.title,
    description: source.description,
    previewSrc: source.previewSrc,
    itemPreviewSrcs: source.itemPreviewSrcs,
    itemCount: source.itemCount,
    slideHidden: source.slideHidden,
    width: source.width,
    height: source.height,
    authorId: source.authorId,
    authorName: source.authorName,
    authorImage: source.authorImage,
    createdAt: new Date().toISOString(),
    canvasId: source.canvasId,
    details: source.details,
    ownedByViewer: source.ownedByViewer,
  } satisfies PublicFeedItem;
}

async function saveOwnedCarouselItems(
  userId: string,
  work: { id: string; kind: string },
  items: PublicWorkItem[],
) {
  const visible = visiblePublicWorkItems(items);
  if (visible.length < 1) return null;
  const snapshot = publicWorkSnapshot(items);
  await prisma.publicWork.update({
    where: { id: work.id },
    data: {
      coverDataUrl: snapshot.coverDataUrl,
      width: snapshot.width,
      height: snapshot.height,
      itemCount: snapshot.itemCount,
      objectIds: snapshot.objectIds,
      items: snapshot.items,
    },
  });
  touchStudioCache(CacheTag.publicFeed);
  return ownedFeedItem(userId, work.id, work.kind);
}

export async function setOwnPublicWorkSlideHidden(
  input: z.infer<typeof ownSlideIndexSchema> & { hidden: boolean },
): Promise<ActionResult<{ item: PublicFeedItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ownSlideIndexSchema
      .extend({ hidden: z.boolean() })
      .safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const work = await loadOwnedCarouselWork(userId, parsed.data.id);
    if (!work) return { success: false, error: messages.errors.generic };
    const items = parsePublicWorkItems(work.items);
    const current = items[parsed.data.index];
    if (!current) return { success: false, error: messages.errors.generic };
    const next = items.map((item, index) =>
      index === parsed.data.index
        ? { ...item, hidden: parsed.data.hidden }
        : item,
    );
    const saved = await saveOwnedCarouselItems(userId, work, next);
    if (!saved) {
      return { success: false, error: messages.errors.generic };
    }
    return { success: true, item: saved };
  } catch (err) {
    console.error("setOwnPublicWorkSlideHidden error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteOwnPublicWorkSlide(
  input: z.infer<typeof ownSlideIndexSchema>,
): Promise<ActionResult<{ item: PublicFeedItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ownSlideIndexSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const work = await loadOwnedCarouselWork(userId, parsed.data.id);
    if (!work) return { success: false, error: messages.errors.generic };
    const items = parsePublicWorkItems(work.items);
    if (!items[parsed.data.index] || items.length < 2) {
      return { success: false, error: messages.errors.generic };
    }
    const next = items.filter((_, index) => index !== parsed.data.index);
    const saved = await saveOwnedCarouselItems(userId, work, next);
    if (!saved) {
      return { success: false, error: messages.errors.generic };
    }
    return { success: true, item: saved };
  } catch (err) {
    console.error("deleteOwnPublicWorkSlide error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function listOwnPublicWorkSlideCandidates(
  input: z.infer<typeof ownWorkIdSchema>,
): Promise<
  ActionResult<{
    candidates: Array<{ objectId: string; title: string; previewSrc: string }>;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ownWorkIdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const work = await loadOwnedCarouselWork(userId, parsed.data.id);
    if (!work?.canvasId) return { success: true, candidates: [] };
    const canvas = await prisma.canvas.findFirst({
      where: { id: work.canvasId, userId, trashedAt: null },
      select: { canvasJSON: true },
    });
    if (!canvas) return { success: true, candidates: [] };
    const published = new Set(
      parsePublicWorkItems(work.items)
        .map((item) => item.objectId)
        .filter((id): id is string => Boolean(id)),
    );
    const frames = listCanvasFramePreviews(canvas.canvasJSON, work.title);
    const candidates = [];
    for (const frame of frames) {
      if (published.has(frame.objectId)) continue;
      const preview = await rasterPreviewFromFrame(frame.preview);
      if (!preview) continue;
      candidates.push({
        objectId: frame.objectId,
        title: frame.title,
        previewSrc: `/api/studio/public-feed/work/${encodeURIComponent(work.id)}/frame?objectId=${encodeURIComponent(frame.objectId)}`,
      });
    }
    return { success: true, candidates };
  } catch (err) {
    console.error("listOwnPublicWorkSlideCandidates error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function addOwnPublicWorkSlides(
  input: { id: string; objectIds: string[] },
): Promise<ActionResult<{ item: PublicFeedItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ownWorkIdSchema
      .extend({
        objectIds: z.array(z.string().trim().min(1).max(120)).min(1).max(40),
      })
      .safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const work = await loadOwnedCarouselWork(userId, parsed.data.id);
    if (!work?.canvasId) {
      return { success: false, error: messages.errors.generic };
    }
    const canvas = await prisma.canvas.findFirst({
      where: { id: work.canvasId, userId, trashedAt: null },
      select: { canvasJSON: true },
    });
    if (!canvas) return { success: false, error: messages.errors.generic };
    const items = parsePublicWorkItems(work.items);
    const published = new Set(
      items
        .map((item) => item.objectId)
        .filter((id): id is string => Boolean(id)),
    );
    const frames = listCanvasFramePreviews(canvas.canvasJSON, work.title);
    const byId = new Map(frames.map((frame) => [frame.objectId, frame]));
    const next = [...items];
    for (const objectId of parsed.data.objectIds) {
      if (published.has(objectId) || next.length >= 40) continue;
      const frame = byId.get(objectId);
      if (!frame) continue;
      const previewDataUrl = await rasterPreviewFromFrame(frame.preview);
      if (!previewDataUrl) continue;
      next.push({
        objectId,
        title: frame.title,
        previewDataUrl,
        width: frame.width,
        height: frame.height,
        hidden: false,
      });
      published.add(objectId);
    }
    if (next.length === items.length) {
      return { success: false, error: messages.errors.generic };
    }
    const saved = await saveOwnedCarouselItems(userId, work, next);
    if (!saved) {
      return { success: false, error: messages.errors.generic };
    }
    return { success: true, item: saved };
  } catch (err) {
    console.error("addOwnPublicWorkSlides error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

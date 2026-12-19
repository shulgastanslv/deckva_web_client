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
import {
  PUBLIC_PREVIEW_MAX_CHARS,
  type PublicFeedKind,
} from "@/lib/studio/public-feed";
import { loadPublicWorkSource } from "@/lib/studio/public-work-source";

export type { PublicFeedKind };

export type PublicFeedItem = {
  id: string;
  kind: PublicFeedKind;
  title: string;
  previewSrc: string;
  width: number | null;
  height: number | null;
  authorId: string;
  authorName: string | null;
  authorImage: string | null;
  createdAt: string;
  canvasId?: string | null;
};

const previewSchema = z
  .string()
  .min(32)
  .max(PUBLIC_PREVIEW_MAX_CHARS)
  .refine(
    (value) => /^data:image\/(png|jpe?g|webp);base64,/i.test(value),
    "Invalid preview",
  );

const publishCanvasItemSchema = z.object({
  canvasId: z.string().trim().min(1),
  objectId: z.string().trim().min(1).max(120),
  kind: z.enum(["frame", "element"]),
  title: z.string().trim().min(1).max(160),
  previewDataUrl: previewSchema,
  width: z.number().int().positive().max(10_000).nullable().optional(),
  height: z.number().int().positive().max(10_000).nullable().optional(),
});

const canvasItemKeySchema = z.object({
  canvasId: z.string().trim().min(1),
  objectId: z.string().trim().min(1).max(120),
});

const publicWorkKeySchema = z.object({
  kind: z.enum(["asset", "frame", "element", "canvas"]),
  id: z.string().trim().min(1).max(64),
});

export async function listPublicFeed(input?: {
  take?: number;
}): Promise<ActionResult<{ items: PublicFeedItem[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = publicFeedListSchema.safeParse(input ?? {});
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const take = parsed.data.take;

    const [assets, canvasItems, canvases] = await Promise.all([
      prisma.mediaAsset.findMany({
        where: { isPublic: true },
        orderBy: { updatedAt: "desc" },
        take,
        select: {
          id: true,
          name: true,
          width: true,
          height: true,
          updatedAt: true,
          userId: true,
          user: { select: { name: true, image: true } },
        },
      }),
      prisma.publicCanvasItem.findMany({
        where: {
          canvas: { trashedAt: null, isPublic: false },
          kind: { in: ["frame", "element"] },
        },
        orderBy: { updatedAt: "desc" },
        take,
        select: {
          id: true,
          kind: true,
          title: true,
          width: true,
          height: true,
          updatedAt: true,
          userId: true,
          canvasId: true,
          user: { select: { name: true, image: true } },
        },
      }),
      prisma.canvas.findMany({
        where: { isPublic: true, trashedAt: null },
        orderBy: { updatedAt: "desc" },
        take,
        select: {
          id: true,
          title: true,
          updatedAt: true,
          userId: true,
          user: { select: { name: true, image: true } },
        },
      }),
    ]);

    const items: PublicFeedItem[] = [
      ...assets.map((row) => ({
        id: row.id,
        kind: "asset" as const,
        title: row.name,
        previewSrc: `/api/studio/public-feed/asset/${encodeURIComponent(row.id)}`,
        width: row.width,
        height: row.height,
        authorId: row.userId,
        authorName: row.user.name,
        authorImage: row.user.image,
        createdAt: row.updatedAt.toISOString(),
      })),
      ...canvasItems.map((row) => ({
        id: row.id,
        kind: row.kind === "frame" ? ("frame" as const) : ("element" as const),
        title: row.title,
        previewSrc: `/api/studio/public-feed/item/${encodeURIComponent(row.id)}`,
        width: row.width,
        height: row.height,
        authorId: row.userId,
        authorName: row.user.name,
        authorImage: row.user.image,
        createdAt: row.updatedAt.toISOString(),
        canvasId: row.canvasId,
      })),
      ...canvases.map((row) => ({
        id: row.id,
        kind: "canvas" as const,
        title: row.title,
        previewSrc: `/api/studio/canvas/${encodeURIComponent(row.id)}/thumb`,
        width: null,
        height: null,
        authorId: row.userId,
        authorName: row.user.name,
        authorImage: row.user.image,
        createdAt: row.updatedAt.toISOString(),
        canvasId: row.id,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, take);

    return { success: true, items };
  } catch (err) {
    console.error("listPublicFeed error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function getCanvasItemPublicState(
  input: z.infer<typeof canvasItemKeySchema>,
): Promise<ActionResult<{ isPublic: boolean }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasItemKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    const row = await prisma.publicCanvasItem.findUnique({
      where: {
        userId_canvasId_objectId: {
          userId,
          canvasId: parsed.data.canvasId,
          objectId: parsed.data.objectId,
        },
      },
      select: { id: true },
    });
    return { success: true, isPublic: Boolean(row) };
  } catch (err) {
    console.error("getCanvasItemPublicState error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function publishCanvasItem(
  input: z.infer<typeof publishCanvasItemSchema>,
): Promise<ActionResult<{ id: string }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publishCanvasItemSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const canvas = await prisma.canvas.findFirst({
      where: { id: parsed.data.canvasId, userId, trashedAt: null },
      select: { id: true },
    });
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const row = await prisma.publicCanvasItem.upsert({
      where: {
        userId_canvasId_objectId: {
          userId,
          canvasId: parsed.data.canvasId,
          objectId: parsed.data.objectId,
        },
      },
      create: {
        userId,
        canvasId: parsed.data.canvasId,
        objectId: parsed.data.objectId,
        kind: parsed.data.kind,
        title: parsed.data.title,
        previewDataUrl: parsed.data.previewDataUrl,
        width: parsed.data.width ?? null,
        height: parsed.data.height ?? null,
      },
      update: {
        kind: parsed.data.kind,
        title: parsed.data.title,
        previewDataUrl: parsed.data.previewDataUrl,
        width: parsed.data.width ?? null,
        height: parsed.data.height ?? null,
      },
      select: { id: true },
    });

    touchStudioCache(CacheTag.publicFeed);
    return { success: true, id: row.id };
  } catch (err) {
    console.error("publishCanvasItem error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function unpublishCanvasItem(
  input: z.infer<typeof canvasItemKeySchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasItemKeySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }
    await prisma.publicCanvasItem.deleteMany({
      where: {
        userId,
        canvasId: parsed.data.canvasId,
        objectId: parsed.data.objectId,
      },
    });
    touchStudioCache(CacheTag.publicFeed);
    return { success: true };
  } catch (err) {
    console.error("unpublishCanvasItem error:", err);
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

    const canvas = await prisma.canvas.findFirst({
      where: {
        id: parsed.data.canvasId,
        trashedAt: null,
        OR: [
          { userId },
          { isPublic: true },
          { publicItems: { some: {} } },
        ],
      },
      select: { id: true },
    });
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const rows = await prisma.publicCanvasItem.findMany({
      where: { canvasId: canvas.id },
      orderBy: [{ title: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        kind: true,
        title: true,
        width: true,
        height: true,
      },
    });

    return {
      success: true,
      slides: rows.map((row) => ({
        id: row.id,
        kind: row.kind === "frame" ? ("frame" as const) : ("element" as const),
        title: row.title,
        previewSrc: `/api/studio/public-feed/item/${encodeURIComponent(row.id)}`,
        width: row.width,
        height: row.height,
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
        title: source.title,
        previewSrc: source.previewSrc,
        width: source.width,
        height: source.height,
        authorId: source.authorId,
        authorName: source.authorName,
        authorImage: source.authorImage,
        createdAt: new Date().toISOString(),
        canvasId: source.canvasId,
        ownedByViewer: source.ownedByViewer,
      },
    };
  } catch (err) {
    console.error("getPublicFeedItem error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

/** Copy a public preview into the viewer's library so generate can use it. */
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
    if (!source.dataUrl) {
      return { success: true, assetId: null };
    }

    const count = await prisma.mediaAsset.count({ where: { userId } });
    if (count >= MEDIA_ASSET_MAX_PER_USER) {
      return { success: true, assetId: null };
    }

    const mimeFromData =
      source.dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
      "image/jpeg";
    const row = await prisma.mediaAsset.create({
      data: {
        userId,
        name: `${source.title}`.slice(0, 240) || "Reference",
        dataUrl: source.dataUrl,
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

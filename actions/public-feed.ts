"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { PUBLIC_PREVIEW_MAX_CHARS } from "@/lib/studio/public-feed";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export type PublicFeedKind = "asset" | "frame" | "element" | "canvas";

export type PublicFeedItem = {
  id: string;
  kind: PublicFeedKind;
  title: string;
  previewSrc: string;
  width: number | null;
  height: number | null;
  authorName: string | null;
  createdAt: string;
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

export async function listPublicFeed(input?: {
  take?: number;
}): Promise<ActionResult<{ items: PublicFeedItem[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const take = Math.min(80, Math.max(1, input?.take ?? 48));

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
          user: { select: { name: true } },
        },
      }),
      prisma.publicCanvasItem.findMany({
        where: { canvas: { trashedAt: null } },
        orderBy: { updatedAt: "desc" },
        take,
        select: {
          id: true,
          kind: true,
          title: true,
          width: true,
          height: true,
          updatedAt: true,
          user: { select: { name: true } },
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
          user: { select: { name: true } },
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
        authorName: row.user.name,
        createdAt: row.updatedAt.toISOString(),
      })),
      ...canvasItems.map((row) => ({
        id: row.id,
        kind: row.kind === "frame" ? ("frame" as const) : ("element" as const),
        title: row.title,
        previewSrc: `/api/studio/public-feed/item/${encodeURIComponent(row.id)}`,
        width: row.width,
        height: row.height,
        authorName: row.user.name,
        createdAt: row.updatedAt.toISOString(),
      })),
      ...canvases.map((row) => ({
        id: row.id,
        kind: "canvas" as const,
        title: row.title,
        previewSrc: `/api/studio/canvas/${encodeURIComponent(row.id)}/thumb`,
        width: null,
        height: null,
        authorName: row.user.name,
        createdAt: row.updatedAt.toISOString(),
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
    return { success: true };
  } catch (err) {
    console.error("unpublishCanvasItem error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

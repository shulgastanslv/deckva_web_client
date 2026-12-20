"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import {
  createEmptyCanvasSchema,
  type CreateEmptyCanvasInput,
} from "@/lib/canvas/create-empty-schema";
import { extractCanvasPreviewUrls } from "@/lib/infinity/canvas-preview";
import { emptyInfinityDocument } from "@/lib/infinity/types";
import { getMessages } from "@/lib/messages";
import { CacheTag, canvasCacheTag } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";
import {
  createCanvasForUser,
  createRemixCanvasForUser,
  deleteTrashedCanvas,
  emptyTrashForUser,
  getOwnedCanvas,
  getPublicCanvasMetaRow,
  getReadableCanvasJson,
  getRemixableCanvas,
  listCanvasesForUser,
  restoreOwnedCanvas,
  setOwnedCanvasPinned,
  trashOwnedCanvas,
  updateOwnedCanvas,
} from "@/server/canvases";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { canvasIdStringSchema } from "@/schemas/actions";

export type { CreateEmptyCanvasInput };

export type CanvasListItem = {
  id: string;
  title: string;
  isPublic: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  trashedAt: string | null;
  sizeBytes: number | null;
};

const listCanvasesSchema = z.object({
  take: z.number().int().min(1).max(100).default(12),
  scope: z.enum(["active", "trashed"]).default("active"),
});

export async function listCanvases(
  input: z.infer<typeof listCanvasesSchema> = { take: 12, scope: "active" },
): Promise<ActionResult<{ canvases: CanvasListItem[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = listCanvasesSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.loadCanvases };
    }

    const canvases = await listCanvasesForUser({
      userId,
      take: parsed.data.take,
      scope: parsed.data.scope,
    });

    return { success: true, canvases };
  } catch (err) {
    console.error("listCanvases error:", err);
    return { success: false, error: messages.errors.loadCanvases };
  }
}

export async function createEmptyCanvas(
  input: CreateEmptyCanvasInput,
): Promise<ActionResult<{ id: string; title: string; isPublic: boolean }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = createEmptyCanvasSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.createCanvas };
    }

    const title = parsed.data.title;
    const canvasJSON = emptyInfinityDocument() as unknown as Prisma.InputJsonValue;

    const canvas = await createCanvasForUser({
      userId,
      title,
      isPublic: parsed.data.isPublic,
      canvasJSON,
    });

    touchStudioCache(CacheTag.canvases);
    return {
      success: true,
      id: canvas.id,
      title: canvas.title,
      isPublic: canvas.isPublic,
    };
  } catch (err) {
    console.error("createEmptyCanvas error:", err);
    return { success: false, error: messages.errors.createCanvas };
  }
}

const getCanvasPreviewSchema = z.object({
  id: z.string().trim().min(1),
});

/** Lightweight slide thumbnails for recents hover (max 4). */
export async function getCanvasPreview(
  input: z.infer<typeof getCanvasPreviewSchema>,
): Promise<ActionResult<{ id: string; previewUrls: string[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = getCanvasPreviewSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const canvas = await getReadableCanvasJson(userId, parsed.data.id);
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    return {
      success: true,
      id: canvas.id,
      previewUrls: extractCanvasPreviewUrls(canvas.canvasJSON),
    };
  } catch (err) {
    console.error("getCanvasPreview error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}

export async function getCanvas(id: string): Promise<
  ActionResult<{
    id: string;
    title: string;
    isPublic: boolean;
    canvasJSON: unknown;
    isOwner: boolean;
    ownerName: string | null;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasIdStringSchema.safeParse(id);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const canvas = await getOwnedCanvas(userId, parsed.data);
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    return {
      success: true,
      id: canvas.id,
      title: canvas.title,
      isPublic: canvas.isPublic,
      canvasJSON: canvas.canvasJSON,
      isOwner: true,
      ownerName: canvas.user.name,
    };
  } catch (err) {
    console.error("getCanvas error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}

const renameCanvasSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1).max(120),
});

export async function renameCanvas(
  input: z.infer<typeof renameCanvasSchema>,
): Promise<ActionResult<{ title: string }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = renameCanvasSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.saveCanvas };
    }

    const updated = await updateOwnedCanvas(userId, parsed.data.id, {
      title: parsed.data.title,
    });
    if (updated.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    touchStudioCache(CacheTag.canvases, canvasCacheTag(parsed.data.id));
    return { success: true, title: parsed.data.title };
  } catch (err) {
    console.error("renameCanvas error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

const saveCanvasSchema = z.object({
  id: z.string().trim().min(1),
  canvasJSON: z.unknown(),
  title: z.string().trim().min(1).max(120).optional(),
  isPublic: z.boolean().optional(),
});

export async function saveCanvas(
  input: z.infer<typeof saveCanvasSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = saveCanvasSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.saveCanvas };
    }

    const previous = await getOwnedCanvas(userId, parsed.data.id);
    if (!previous) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const data: Prisma.CanvasUpdateManyMutationInput = {
      canvasJSON: parsed.data.canvasJSON as Prisma.InputJsonValue,
    };
    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.isPublic !== undefined) data.isPublic = parsed.data.isPublic;

    const updated = await updateOwnedCanvas(userId, parsed.data.id, data);
    if (updated.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const { syncCanvasObjectTrash } = await import("@/server/object-trash");
    await syncCanvasObjectTrash({
      userId,
      canvasId: parsed.data.id,
      previousJSON: previous.canvasJSON,
      nextJSON: parsed.data.canvasJSON,
    });

    touchStudioCache(CacheTag.canvases, canvasCacheTag(parsed.data.id));
    return { success: true };
  } catch (err) {
    console.error("saveCanvas error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

/** Soft-delete: move canvas to trash. */
export async function trashCanvas(id: string): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasIdStringSchema.safeParse(id);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const updated = await trashOwnedCanvas(userId, parsed.data);
    if (updated.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    touchStudioCache(CacheTag.canvases, canvasCacheTag(parsed.data));
    return { success: true };
  } catch (err) {
    console.error("trashCanvas error:", err);
    return { success: false, error: messages.errors.deleteCanvas };
  }
}

export async function restoreCanvas(id: string): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasIdStringSchema.safeParse(id);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const updated = await restoreOwnedCanvas(userId, parsed.data);
    if (updated.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    touchStudioCache(CacheTag.canvases, canvasCacheTag(parsed.data));
    return { success: true };
  } catch (err) {
    console.error("restoreCanvas error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

/** Hard-delete (trash only). */
export async function deleteCanvas(id: string): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasIdStringSchema.safeParse(id);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const deleted = await deleteTrashedCanvas(userId, parsed.data);
    if (deleted.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    touchStudioCache(CacheTag.canvases, canvasCacheTag(parsed.data));
    return { success: true };
  } catch (err) {
    console.error("deleteCanvas error:", err);
    return { success: false, error: messages.errors.deleteCanvas };
  }
}

export async function emptyTrash(): Promise<ActionResult<{ count: number }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const deleted = await emptyTrashForUser(userId);

    touchStudioCache(CacheTag.canvases);
    return { success: true, count: deleted.count };
  } catch (err) {
    console.error("emptyTrash error:", err);
    return { success: false, error: messages.errors.deleteCanvas };
  }
}

const setCanvasPinnedSchema = z.object({
  id: z.string().trim().min(1),
  pinned: z.boolean(),
});

export async function setCanvasPinned(
  input: z.infer<typeof setCanvasPinnedSchema>,
): Promise<ActionResult<{ pinned: boolean }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = setCanvasPinnedSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.saveCanvas };
    }

    const updated = await setOwnedCanvasPinned(
      userId,
      parsed.data.id,
      parsed.data.pinned,
    );
    if (updated.count === 0) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    touchStudioCache(CacheTag.canvases, canvasCacheTag(parsed.data.id));
    return { success: true, pinned: parsed.data.pinned };
  } catch (err) {
    console.error("setCanvasPinned error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

const publicCanvasMetaSchema = z.object({
  id: z.string().trim().min(1),
});

/** Public metadata for remix — does not return canvas JSON. */
export async function getPublicCanvasMeta(
  input: z.infer<typeof publicCanvasMetaSchema>,
): Promise<
  ActionResult<{
    id: string;
    title: string;
    authorName: string | null;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = publicCanvasMetaSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }
    const canvas = await getPublicCanvasMetaRow(parsed.data.id);
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }
    return {
      success: true,
      id: canvas.id,
      title: canvas.title,
      authorName: canvas.user.name,
    };
  } catch (err) {
    console.error("getPublicCanvasMeta error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}

const remixCanvasSchema = z.object({
  id: z.string().trim().min(1),
});

/** Copy a readable canvas into a new private canvas owned by the caller. */
export async function remixCanvas(
  input: z.infer<typeof remixCanvasSchema>,
): Promise<
  ActionResult<{
    id: string;
    title: string;
    sourceId: string;
    sourceTitle: string;
    authorName: string | null;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = remixCanvasSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const source = await getRemixableCanvas(userId, parsed.data.id);
    if (!source) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const title = `Remix · ${source.title.trim() || "Canvas"}`.slice(0, 120);
    const canvas = await createRemixCanvasForUser({
      userId,
      title,
      canvasJSON: source.canvasJSON as Prisma.InputJsonValue,
    });

    touchStudioCache(CacheTag.canvases);
    return {
      success: true,
      id: canvas.id,
      title: canvas.title,
      sourceId: source.id,
      sourceTitle: source.title,
      authorName: source.user.name,
    };
  } catch (err) {
    console.error("remixCanvas error:", err);
    return { success: false, error: messages.errors.createCanvas };
  }
}

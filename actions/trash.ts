"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth/session";
import { CacheTag } from "@/lib/keys";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { touchStudioCache } from "@/lib/server/revalidate";
import {
  deleteTrashedCanvasObject,
  listTrashedCanvasObjects,
  restoreTrashedCanvasObject,
} from "@/server/object-trash";

const idSchema = z.object({ id: z.string().trim().min(1) });

export type TrashChatItem = {
  id: string;
  title: string;
  canvasId: string;
  canvasTitle: string;
  trashedAt: string;
};

export type TrashAssetItem = {
  id: string;
  name: string;
  mimeType: string;
  trashedAt: string;
};

export type TrashFolderItem = {
  id: string;
  name: string;
  trashedAt: string;
};

export type TrashNamedItem = {
  id: string;
  name: string;
  trashedAt: string;
};

export type TrashObjectItem = {
  id: string;
  label: string;
  kind: string;
  canvasId: string;
  canvasTitle: string;
  canvasTrashed: boolean;
  trashedAt: string;
};

export type UserTrashContents = {
  chats: TrashChatItem[];
  assets: TrashAssetItem[];
  folders: TrashFolderItem[];
  objects: TrashObjectItem[];
  brandKits: TrashNamedItem[];
  skills: TrashNamedItem[];
};

export async function listUserTrash(): Promise<
  ActionResult<UserTrashContents>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const [chats, assets, folders, objects, brandKits, skills] =
      await Promise.all([
        prisma.canvasChatSession.findMany({
          where: {
            archivedAt: { not: null },
            canvas: { userId, trashedAt: null },
          },
          orderBy: { archivedAt: "desc" },
          take: 100,
          select: {
            id: true,
            title: true,
            archivedAt: true,
            canvasId: true,
            canvas: { select: { title: true } },
          },
        }),
        prisma.mediaAsset.findMany({
          where: { userId, trashedAt: { not: null } },
          orderBy: { trashedAt: "desc" },
          take: 100,
          select: { id: true, name: true, mimeType: true, trashedAt: true },
        }),
        prisma.mediaFolder.findMany({
          where: { userId, trashedAt: { not: null } },
          orderBy: { trashedAt: "desc" },
          take: 100,
          select: { id: true, name: true, trashedAt: true },
        }),
        listTrashedCanvasObjects(userId),
        prisma.brandKit.findMany({
          where: { userId, trashedAt: { not: null } },
          orderBy: { trashedAt: "desc" },
          take: 50,
          select: { id: true, name: true, trashedAt: true },
        }),
        prisma.personalStyle.findMany({
          where: { userId, trashedAt: { not: null } },
          orderBy: { trashedAt: "desc" },
          take: 50,
          select: { id: true, name: true, trashedAt: true },
        }),
      ]);

    return {
      success: true,
      chats: chats.map((row) => ({
        id: row.id,
        title: row.title,
        canvasId: row.canvasId,
        canvasTitle: row.canvas.title,
        trashedAt: row.archivedAt!.toISOString(),
      })),
      assets: assets.map((row) => ({
        id: row.id,
        name: row.name,
        mimeType: row.mimeType,
        trashedAt: row.trashedAt!.toISOString(),
      })),
      folders: folders.map((row) => ({
        id: row.id,
        name: row.name,
        trashedAt: row.trashedAt!.toISOString(),
      })),
      objects,
      brandKits: brandKits.map((row) => ({
        id: row.id,
        name: row.name,
        trashedAt: row.trashedAt!.toISOString(),
      })),
      skills: skills.map((row) => ({
        id: row.id,
        name: row.name,
        trashedAt: row.trashedAt!.toISOString(),
      })),
    };
  } catch (err) {
    console.error("listUserTrash error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

async function ownedId(
  input: z.infer<typeof idSchema>,
): Promise<{ userId: string; id: string } | null> {
  const userId = await requireUserId();
  if (!userId) return null;
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return null;
  return { userId, id: parsed.data.id };
}

export async function restoreTrashedChat(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const updated = await prisma.canvasChatSession.updateMany({
      where: {
        id: owned.id,
        archivedAt: { not: null },
        canvas: { userId: owned.userId },
      },
      data: { archivedAt: null },
    });
    if (updated.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.chats);
    return { success: true };
  } catch (err) {
    console.error("restoreTrashedChat error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteTrashedChat(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const deleted = await prisma.canvasChatSession.deleteMany({
      where: {
        id: owned.id,
        archivedAt: { not: null },
        canvas: { userId: owned.userId },
      },
    });
    if (deleted.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.chats);
    return { success: true };
  } catch (err) {
    console.error("deleteTrashedChat error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function restoreTrashedAsset(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const updated = await prisma.mediaAsset.updateMany({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
      data: { trashedAt: null },
    });
    if (updated.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.assets, CacheTag.folders);
    return { success: true };
  } catch (err) {
    console.error("restoreTrashedAsset error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteTrashedAsset(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const deleted = await prisma.mediaAsset.deleteMany({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
    });
    if (deleted.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.assets, CacheTag.folders);
    return { success: true };
  } catch (err) {
    console.error("deleteTrashedAsset error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

async function folderSubtreeIds(userId: string, rootId: string) {
  const folders = await prisma.mediaFolder.findMany({
    where: { userId },
    select: { id: true, parentId: true },
  });
  const ids = new Set<string>([rootId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const folder of folders) {
      if (folder.parentId && ids.has(folder.parentId) && !ids.has(folder.id)) {
        ids.add(folder.id);
        grew = true;
      }
    }
  }
  return [...ids];
}

export async function restoreTrashedFolder(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const folder = await prisma.mediaFolder.findFirst({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
      select: { id: true },
    });
    if (!folder) return { success: false, error: messages.errors.generic };
    const ids = await folderSubtreeIds(owned.userId, folder.id);
    await prisma.$transaction([
      prisma.mediaFolder.updateMany({
        where: { userId: owned.userId, id: { in: ids } },
        data: { trashedAt: null },
      }),
      prisma.mediaAsset.updateMany({
        where: { userId: owned.userId, folderId: { in: ids } },
        data: { trashedAt: null },
      }),
    ]);
    touchStudioCache(CacheTag.assets, CacheTag.folders);
    return { success: true };
  } catch (err) {
    console.error("restoreTrashedFolder error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteTrashedFolder(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const folder = await prisma.mediaFolder.findFirst({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
      select: { id: true },
    });
    if (!folder) return { success: false, error: messages.errors.generic };
    const ids = await folderSubtreeIds(owned.userId, folder.id);
    await prisma.$transaction([
      prisma.mediaAsset.deleteMany({
        where: {
          userId: owned.userId,
          folderId: { in: ids },
          trashedAt: { not: null },
        },
      }),
      prisma.mediaFolder.deleteMany({
        where: { userId: owned.userId, id: { in: ids }, trashedAt: { not: null } },
      }),
    ]);
    touchStudioCache(CacheTag.assets, CacheTag.folders);
    return { success: true };
  } catch (err) {
    console.error("deleteTrashedFolder error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function restoreTrashedObject(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const ok = await restoreTrashedCanvasObject(owned.userId, owned.id);
    if (!ok) return { success: false, error: messages.errors.generic };
    touchStudioCache(CacheTag.canvases);
    return { success: true };
  } catch (err) {
    console.error("restoreTrashedObject error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteTrashedObject(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const ok = await deleteTrashedCanvasObject(owned.userId, owned.id);
    if (!ok) return { success: false, error: messages.errors.generic };
    return { success: true };
  } catch (err) {
    console.error("deleteTrashedObject error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function restoreTrashedBrandKit(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const updated = await prisma.brandKit.updateMany({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
      data: { trashedAt: null },
    });
    if (updated.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.brandKits);
    return { success: true };
  } catch (err) {
    console.error("restoreTrashedBrandKit error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteTrashedBrandKit(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const deleted = await prisma.brandKit.deleteMany({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
    });
    if (deleted.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.brandKits);
    return { success: true };
  } catch (err) {
    console.error("deleteTrashedBrandKit error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function restoreTrashedSkill(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const updated = await prisma.personalStyle.updateMany({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
      data: { trashedAt: null },
    });
    if (updated.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.personalStyles);
    return { success: true };
  } catch (err) {
    console.error("restoreTrashedSkill error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteTrashedSkill(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const owned = await ownedId(input);
    if (!owned) return { success: false, error: messages.errors.signIn };
    const deleted = await prisma.personalStyle.deleteMany({
      where: { id: owned.id, userId: owned.userId, trashedAt: { not: null } },
    });
    if (deleted.count === 0) {
      return { success: false, error: messages.errors.generic };
    }
    touchStudioCache(CacheTag.personalStyles);
    return { success: true };
  } catch (err) {
    console.error("deleteTrashedSkill error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function emptyUserTrash(): Promise<ActionResult<{ count: number }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const [canvases, chats, assets, folders, objects, brands, skills] =
      await prisma.$transaction([
        prisma.canvas.deleteMany({
          where: { userId, trashedAt: { not: null } },
        }),
        prisma.canvasChatSession.deleteMany({
          where: { archivedAt: { not: null }, canvas: { userId } },
        }),
        prisma.mediaAsset.deleteMany({
          where: { userId, trashedAt: { not: null } },
        }),
        prisma.mediaFolder.deleteMany({
          where: { userId, trashedAt: { not: null } },
        }),
        prisma.canvasTrashObject.deleteMany({ where: { userId } }),
        prisma.brandKit.deleteMany({
          where: { userId, trashedAt: { not: null } },
        }),
        prisma.personalStyle.deleteMany({
          where: { userId, trashedAt: { not: null } },
        }),
      ]);

    touchStudioCache(
      CacheTag.canvases,
      CacheTag.chats,
      CacheTag.assets,
      CacheTag.folders,
      CacheTag.brandKits,
      CacheTag.personalStyles,
    );
    return {
      success: true,
      count:
        canvases.count +
        chats.count +
        assets.count +
        folders.count +
        objects.count +
        brands.count +
        skills.count,
    };
  } catch (err) {
    console.error("emptyUserTrash error:", err);
    return { success: false, error: messages.errors.deleteCanvas };
  }
}

"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import {
  createMediaAssetSchema,
  deleteMediaAssetSchema,
  listMediaAssetsSchema,
  MEDIA_ASSET_MAX_PER_USER,
  mediaAssetIdsSchema,
  type CreateMediaAssetInput,
} from "@/lib/assets/media-asset-schema";
import {
  createMediaFolderSchema,
  deleteMediaFolderSchema,
  MEDIA_FOLDER_MAX_DEPTH,
  MEDIA_FOLDER_MAX_PER_USER,
  moveMediaAssetSchema,
  renameMediaFolderSchema,
} from "@/lib/assets/media-folder-schema";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { CacheTag } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";
import { listMediaFoldersForUser } from "@/server/assets";
import type { ActionResult } from "@/lib/action-result";

export type MediaAssetListItem = {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  bytes: number | null;
  width: number | null;
  height: number | null;
  folderId: string | null;
  isPublic: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type MediaFolderListItem = {
  id: string;
  name: string;
  parentId: string | null;
  assetCount: number;
  createdAt: string;
  updatedAt: string;
};

const assetSelect = {
  id: true,
  name: true,
  dataUrl: true,
  mimeType: true,
  bytes: true,
  width: true,
  height: true,
  folderId: true,
  isPublic: true,
  tags: true,
  createdAt: true,
  updatedAt: true,
} as const;

function mapAsset(row: {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  bytes: number | null;
  width: number | null;
  height: number | null;
  folderId: string | null;
  isPublic: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}): MediaAssetListItem {
  return {
    id: row.id,
    name: row.name,
    dataUrl: row.dataUrl,
    mimeType: row.mimeType,
    bytes: row.bytes,
    width: row.width,
    height: row.height,
    folderId: row.folderId,
    isPublic: row.isPublic,
    tags: row.tags,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const setMediaAssetPublicSchema = z.object({
  id: z.string().cuid(),
  isPublic: z.boolean(),
});

export async function setMediaAssetPublic(
  input: z.infer<typeof setMediaAssetPublicSchema>,
): Promise<ActionResult<{ asset: MediaAssetListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = setMediaAssetPublicSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const existing = await prisma.mediaAsset.findFirst({
      where: { id: parsed.data.id, userId },
      select: {
        id: true,
        name: true,
        dataUrl: true,
        width: true,
        height: true,
      },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }

    const row = await prisma.mediaAsset.update({
      where: { id: parsed.data.id },
      data: { isPublic: parsed.data.isPublic },
      select: assetSelect,
    });

    const { syncAssetPublicWork } = await import("@/actions/public-feed");
    await syncAssetPublicWork({
      userId,
      assetId: existing.id,
      isPublic: parsed.data.isPublic,
      title: existing.name,
      dataUrl: existing.dataUrl,
      width: existing.width,
      height: existing.height,
    });

    touchStudioCache(CacheTag.assets, CacheTag.publicFeed);
    return { success: true, asset: mapAsset(row) };
  } catch (err) {
    console.error("setMediaAssetPublic error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

async function assertOwnedFolder(
  userId: string,
  folderId: string | null | undefined,
): Promise<boolean> {
  if (!folderId) return true;
  const folder = await prisma.mediaFolder.findFirst({
    where: { id: folderId, userId },
    select: { id: true },
  });
  return Boolean(folder);
}

async function folderDepth(userId: string, folderId: string): Promise<number> {
  let depth = 1;
  let current: string | null = folderId;
  const seen = new Set<string>();
  while (current) {
    if (seen.has(current) || depth > MEDIA_FOLDER_MAX_DEPTH + 1) break;
    seen.add(current);
    const row: { parentId: string | null } | null =
      await prisma.mediaFolder.findFirst({
        where: { id: current, userId },
        select: { parentId: true },
      });
    current = row?.parentId ?? null;
    if (current) depth += 1;
  }
  return depth;
}

export async function listMediaFolders(): Promise<
  ActionResult<{ folders: MediaFolderListItem[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const folders = await listMediaFoldersForUser(userId);
    return { success: true, folders };
  } catch (err) {
    console.error("listMediaFolders error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function createMediaFolder(
  input: z.infer<typeof createMediaFolderSchema>,
): Promise<ActionResult<{ folder: MediaFolderListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = createMediaFolderSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.nameRequired };
    }

    const count = await prisma.mediaFolder.count({ where: { userId } });
    if (count >= MEDIA_FOLDER_MAX_PER_USER) {
      return { success: false, error: messages.errors.generic };
    }

    const parentId = parsed.data.parentId ?? null;
    if (parentId) {
      if (!(await assertOwnedFolder(userId, parentId))) {
        return { success: false, error: messages.errors.generic };
      }
      const depth = await folderDepth(userId, parentId);
      if (depth >= MEDIA_FOLDER_MAX_DEPTH) {
        return { success: false, error: messages.errors.generic };
      }
    }

    const row = await prisma.mediaFolder.create({
      data: { userId, name: parsed.data.name, parentId },
      select: {
        id: true,
        name: true,
        parentId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    touchStudioCache(CacheTag.folders, CacheTag.assets);
    return {
      success: true,
      folder: {
        id: row.id,
        name: row.name,
        parentId: row.parentId,
        assetCount: 0,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
    };
  } catch (err) {
    console.error("createMediaFolder error:", err);
    return { success: false, error: messages.errors.createFolder };
  }
}

export async function renameMediaFolder(
  input: z.infer<typeof renameMediaFolderSchema>,
): Promise<ActionResult<{ folder: MediaFolderListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = renameMediaFolderSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.nameRequired };
    }

    const existing = await prisma.mediaFolder.findFirst({
      where: { id: parsed.data.id, userId },
      select: {
        id: true,
        parentId: true,
        _count: { select: { assets: true } },
      },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }

    const row = await prisma.mediaFolder.update({
      where: { id: existing.id },
      data: { name: parsed.data.name },
      select: {
        id: true,
        name: true,
        parentId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    touchStudioCache(CacheTag.folders, CacheTag.assets);
    return {
      success: true,
      folder: {
        id: row.id,
        name: row.name,
        parentId: row.parentId,
        assetCount: existing._count.assets,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
    };
  } catch (err) {
    console.error("renameMediaFolder error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteMediaFolder(
  input: z.infer<typeof deleteMediaFolderSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = deleteMediaFolderSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const folder = await prisma.mediaFolder.findFirst({
      where: { id: parsed.data.id, userId, trashedAt: null },
      select: { id: true },
    });
    if (!folder) {
      return { success: false, error: messages.errors.generic };
    }

    const folders = await prisma.mediaFolder.findMany({
      where: { userId, trashedAt: null },
      select: { id: true, parentId: true },
    });
    const ids = new Set<string>([folder.id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const row of folders) {
        if (row.parentId && ids.has(row.parentId) && !ids.has(row.id)) {
          ids.add(row.id);
          grew = true;
        }
      }
    }
    const trashedAt = new Date();
    await prisma.$transaction([
      prisma.mediaFolder.updateMany({
        where: { userId, id: { in: [...ids] }, trashedAt: null },
        data: { trashedAt },
      }),
      prisma.mediaAsset.updateMany({
        where: { userId, folderId: { in: [...ids] }, trashedAt: null },
        data: { trashedAt },
      }),
    ]);

    touchStudioCache(CacheTag.folders, CacheTag.assets);
    return { success: true };
  } catch (err) {
    console.error("deleteMediaFolder error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function moveMediaAsset(
  input: z.infer<typeof moveMediaAssetSchema>,
): Promise<ActionResult<{ asset: MediaAssetListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = moveMediaAssetSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    if (!(await assertOwnedFolder(userId, parsed.data.folderId))) {
      return { success: false, error: messages.errors.generic };
    }

    const existing = await prisma.mediaAsset.findFirst({
      where: { id: parsed.data.id, userId },
      select: { id: true },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }

    const row = await prisma.mediaAsset.update({
      where: { id: existing.id },
      data: { folderId: parsed.data.folderId },
      select: assetSelect,
    });

    touchStudioCache(CacheTag.assets, CacheTag.folders);
    return { success: true, asset: mapAsset(row) };
  } catch (err) {
    console.error("moveMediaAsset error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function listMediaAssets(
  input: z.infer<typeof listMediaAssetsSchema> = { take: 48 },
): Promise<ActionResult<{ assets: MediaAssetListItem[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = listMediaAssetsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const folderFilter =
      parsed.data.folderId === undefined
        ? {}
        : { folderId: parsed.data.folderId };

    const rows = await prisma.mediaAsset.findMany({
      where: { userId, trashedAt: null, ...folderFilter },
      orderBy: { updatedAt: "desc" },
      take: parsed.data.take,
      select: assetSelect,
    });

    return { success: true, assets: rows.map(mapAsset) };
  } catch (err) {
    console.error("listMediaAssets error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function getMediaAssetsByIds(
  input: z.infer<typeof mediaAssetIdsSchema>,
): Promise<ActionResult<{ assets: MediaAssetListItem[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = mediaAssetIdsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const rows = await prisma.mediaAsset.findMany({
      where: { userId, trashedAt: null, id: { in: parsed.data.ids } },
      select: assetSelect,
    });

    const byId = new Map(rows.map((row) => [row.id, row]));
    const ordered = parsed.data.ids
      .map((id) => byId.get(id))
      .filter((row): row is NonNullable<typeof row> => Boolean(row));

    return { success: true, assets: ordered.map(mapAsset) };
  } catch (err) {
    console.error("getMediaAssetsByIds error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function createMediaAsset(
  input: CreateMediaAssetInput,
): Promise<ActionResult<{ asset: MediaAssetListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = createMediaAssetSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.assetTooLarge };
    }

    if (!(await assertOwnedFolder(userId, parsed.data.folderId))) {
      return { success: false, error: messages.errors.generic };
    }

    const count = await prisma.mediaAsset.count({ where: { userId } });
    if (count >= MEDIA_ASSET_MAX_PER_USER) {
      return { success: false, error: messages.errors.generic };
    }

    const mimeFromData =
      parsed.data.dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
      "image/png";

    const row = await prisma.mediaAsset.create({
      data: {
        userId,
        name: parsed.data.name,
        dataUrl: parsed.data.dataUrl,
        mimeType: (parsed.data.mimeType ?? mimeFromData).toLowerCase(),
        width: parsed.data.width ?? null,
        height: parsed.data.height ?? null,
        bytes: parsed.data.bytes ?? null,
        tags: parsed.data.tags ?? [],
        folderId: parsed.data.folderId ?? null,
      },
      select: assetSelect,
    });

    touchStudioCache(CacheTag.assets);
    return { success: true, asset: mapAsset(row) };
  } catch (err) {
    console.error("createMediaAsset error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteMediaAsset(
  input: z.infer<typeof deleteMediaAssetSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = deleteMediaAssetSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const result = await prisma.mediaAsset.updateMany({
      where: { id: parsed.data.id, userId, trashedAt: null },
      data: { trashedAt: new Date() },
    });
    if (result.count === 0) {
      return { success: false, error: messages.errors.generic };
    }

    touchStudioCache(CacheTag.assets, CacheTag.folders);
    return { success: true };
  } catch (err) {
    console.error("deleteMediaAsset error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

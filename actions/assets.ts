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
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export type MediaAssetListItem = {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  bytes: number | null;
  width: number | null;
  height: number | null;
  createdAt: string;
  updatedAt: string;
};

function mapAsset(row: {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  bytes: number | null;
  width: number | null;
  height: number | null;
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
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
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

    const rows = await prisma.mediaAsset.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: parsed.data.take,
      select: {
        id: true,
        name: true,
        dataUrl: true,
        mimeType: true,
        bytes: true,
        width: true,
        height: true,
        createdAt: true,
        updatedAt: true,
      },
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
      where: { userId, id: { in: parsed.data.ids } },
      select: {
        id: true,
        name: true,
        dataUrl: true,
        mimeType: true,
        bytes: true,
        width: true,
        height: true,
        createdAt: true,
        updatedAt: true,
      },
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
      },
      select: {
        id: true,
        name: true,
        dataUrl: true,
        mimeType: true,
        bytes: true,
        width: true,
        height: true,
        createdAt: true,
        updatedAt: true,
      },
    });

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

    const result = await prisma.mediaAsset.deleteMany({
      where: { id: parsed.data.id, userId },
    });
    if (result.count === 0) {
      return { success: false, error: messages.errors.generic };
    }

    return { success: true };
  } catch (err) {
    console.error("deleteMediaAsset error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

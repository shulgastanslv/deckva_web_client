import { z } from "zod";

export const MEDIA_FOLDER_MAX_PER_USER = 40;

export const createMediaFolderSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export const renameMediaFolderSchema = z.object({
  id: z.string().cuid(),
  name: z.string().trim().min(1).max(80),
});

export const deleteMediaFolderSchema = z.object({
  id: z.string().cuid(),
});

export const moveMediaAssetSchema = z.object({
  id: z.string().cuid(),
  folderId: z.string().cuid().nullable(),
});

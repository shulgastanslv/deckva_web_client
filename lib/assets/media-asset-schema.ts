import { z } from "zod";

/** 10 MB binary → ~13.4M base64 chars; keep headroom for the data: prefix. */
export const MEDIA_ASSET_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_ASSET_MAX_DATA_URL = 14_200_000;
export const MEDIA_ASSET_MAX_PER_USER = 200;

export const createMediaAssetSchema = z.object({
  name: z.string().trim().min(1).max(240),
  dataUrl: z
    .string()
    .min(32)
    .max(MEDIA_ASSET_MAX_DATA_URL)
    .refine(
      (value) => /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value),
      "Invalid image",
    ),
  mimeType: z
    .string()
    .trim()
    .regex(/^image\/(png|jpe?g|webp|gif)$/i)
    .optional(),
  width: z.number().int().positive().max(10_000).nullable().optional(),
  height: z.number().int().positive().max(10_000).nullable().optional(),
  bytes: z.number().int().nonnegative().max(MEDIA_ASSET_MAX_BYTES).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  folderId: z.string().cuid().nullable().optional(),
});

export const listMediaAssetsSchema = z.object({
  take: z.number().int().min(1).max(100).default(48),
  folderId: z.string().cuid().nullable().optional(),
});

export const mediaAssetIdsSchema = z.object({
  ids: z.array(z.string().cuid()).min(1).max(24),
});

export const deleteMediaAssetSchema = z.object({
  id: z.string().cuid(),
});

export type CreateMediaAssetInput = z.infer<typeof createMediaAssetSchema>;

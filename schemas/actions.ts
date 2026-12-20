import { z } from "zod";

import { connectorPeriodSchema } from "@/schemas/domain";

export const canvasIdParamSchema = z.object({
  id: z.string().trim().min(1),
});

export const canvasIdStringSchema = z.string().trim().min(1);

export const publicFeedListSchema = z.object({
  take: z.number().int().min(1).max(120).optional().default(48),
  cursor: z.string().trim().min(1).max(80).optional(),
  kind: z.enum(["asset", "frame", "element", "canvas", "video"]).optional(),
  mine: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  image: z.string().nullable().optional(),
});

export const deleteAccountSchema = z.object({
  confirm: z.string().trim().min(1),
});

export const connectorsAnalyticsSchema = z.object({
  period: connectorPeriodSchema.optional(),
  provider: z.string().trim().min(1).optional(),
});

export const connectorProviderSchema = z.enum(["google-drive", "pinterest"]);

export const googleDriveFilesSchema = z.object({
  query: z.string().trim().max(200).optional(),
  pageToken: z.string().trim().min(1).optional(),
});

export const googleDriveImportSchema = z.object({
  fileId: z.string().trim().min(1),
  dataUrl: z.string().optional(),
  name: z.string().trim().max(160).optional(),
  tags: z.array(z.string().trim().min(1)).max(12).optional(),
});

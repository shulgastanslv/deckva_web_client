import { z } from "zod";

export const canvasSchema = z.object({
  id: z.string(),
  title: z.string(),
  isPublic: z.boolean(),
  canvasJSON: z.unknown(),
  isOwner: z.boolean().optional(),
  ownerName: z.string().nullable().optional(),
});

export type CanvasParsed = z.infer<typeof canvasSchema>;

export const frameObjectSchema = z
  .object({
    infinityKind: z.literal("frame").optional(),
    id: z.string().optional(),
  })
  .passthrough();

export const infinityDocumentSchema = z.object({
  format: z.literal("infinity"),
  version: z.literal(1),
  objects: z.array(z.record(z.string(), z.unknown())),
  viewport: z
    .object({
      zoom: z.number(),
      panX: z.number(),
      panY: z.number(),
    })
    .optional(),
  generationHistory: z
    .array(
      z.object({
        id: z.string(),
        topic: z.string(),
        style: z.string(),
        language: z.string(),
        brand: z.string().nullable(),
        createdAt: z.string(),
        frameCount: z.number(),
        previewUrls: z.array(z.string()),
        groupId: z.string().optional(),
      }),
    )
    .optional(),
});

export type InfinityDocumentParsed = z.infer<typeof infinityDocumentSchema>;

export const canvasListItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  isPublic: z.boolean(),
  pinned: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  trashedAt: z.string().nullable(),
  sizeBytes: z.number().nullable(),
});

export type CanvasListItemParsed = z.infer<typeof canvasListItemSchema>;

export const mediaAssetListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  dataUrl: z.string(),
  mimeType: z.string(),
  bytes: z.number().nullable(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  folderId: z.string().nullable(),
  isPublic: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const chatSessionSchema = z.object({
  id: z.string(),
  title: z.string(),
  updatedAt: z.string(),
  createdAt: z.string(),
  archivedAt: z.string().nullable(),
});

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.string(),
  content: z.string(),
  meta: z.unknown(),
  createdAt: z.string(),
});

export const publicFeedKindSchema = z.enum([
  "canvas",
  "frame",
  "element",
  "asset",
]);

export const publicFeedItemSchema = z.object({
  kind: publicFeedKindSchema,
  id: z.string(),
  title: z.string(),
  previewSrc: z.string().optional(),
  authorId: z.string().optional(),
  authorName: z.string().nullable().optional(),
  authorImage: z.string().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  createdAt: z.string().optional(),
  canvasId: z.string().nullable().optional(),
});

export const brandKitListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const brandKitSchema = z.object({
  id: z.string(),
  name: z.string(),
  colors: z
    .object({
      bg: z.string(),
      text: z.string(),
      accent: z.string(),
      surface: z.string(),
    })
    .optional(),
  fonts: z
    .object({
      display: z.string(),
      body: z.string(),
    })
    .optional(),
});

export const connectorPeriodSchema = z.enum(["7d", "30d", "90d"]);

export const connectorSchema = z.object({
  id: z.enum(["google-drive", "pinterest"]),
  status: z.enum(["disconnected", "connected", "error", "expired"]),
  displayName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  externalAccountId: z.string().nullable(),
  scopes: z.array(z.string()),
  connectedAt: z.string().nullable(),
  lastSyncedAt: z.string().nullable(),
  errorMessage: z.string().nullable(),
  accountId: z.string().nullable(),
});

export const personalStyleSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  prompt: z.string(),
  kind: z.enum(["CAROUSEL", "IMAGE", "VIDEO"]),
  styleName: z.string().nullable(),
  slidesCount: z.number(),
  brandHandle: z.string().nullable(),
  command: z.string().nullable(),
  favorite: z.boolean(),
  updatedAt: z.string(),
});

export const styleChipSchema = z.object({
  id: z.string(),
  title: z.string(),
  slash: z.string().optional(),
  styleName: z.string().nullable().optional(),
  personalId: z.string().nullable().optional(),
});

export const themeIdSchema = z.string().trim().min(1);


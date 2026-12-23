import { z } from "zod";

export const stringIdListSchema = z.array(z.string().trim().min(1));

export const generationPrefsSchema = z.object({
  defaultSkillId: z.string().trim().min(1).nullable().optional().default(null),
  slidesCount: z.coerce.number().int().min(1).max(20).optional().default(6),
  brandHandle: z.string().trim().max(80).nullable().optional().default(null),
  askChangeEachGen: z.boolean().optional().default(true),
  styleName: z.string().trim().min(1).nullable().optional().default(null),
});

export type GenerationPrefsParsed = z.infer<typeof generationPrefsSchema>;

export {
  notifyPrefsSchema,
  type NotifyPrefs,
} from "@/lib/notifications/prefs";

export const pendingAssetIdsSchema = z.object({
  canvasId: z.string().trim().min(1),
  assetIds: z.array(z.string().trim().min(1)).max(8),
});

export const pendingAgentFilesSchema = z.object({
  canvasId: z.string().trim().min(1),
  files: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(240),
        text: z.string().optional(),
        dataUrl: z.string().optional(),
      }),
    )
    .max(6),
});

export const studioGenerateIntentSchema = z.object({
  type: z.literal("generate"),
  canvasId: z.string().trim().min(1),
  topic: z.string(),
  title: z.string().optional(),
  slidesCount: z.number().optional(),
  styleName: z.string().nullable().optional(),
  language: z.string().optional(),
  brand: z.string().nullable().optional(),
  brandKitId: z.string().nullable().optional(),
  questions: z.array(z.string()).optional(),
  flow: z.enum(["chat", "direct"]).optional(),
  thinking: z.boolean().optional(),
  skipQuestions: z.boolean().optional(),
  mode: z.enum(["generate", "skill-creator"]).optional(),
  personalStyleId: z.string().nullable().optional(),
  builtinSlash: z.string().nullable().optional(),
  publicWorkId: z.string().trim().min(1).max(80).nullable().optional(),
  format: z.string().trim().min(1).max(24).nullable().optional(),
});

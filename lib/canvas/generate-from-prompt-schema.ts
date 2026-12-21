import { z } from "zod";

/** Clarifying answers / rules mixed into `/generate` (max 12 × 240). */
export const clarifyingAnswersField = z
  .array(z.string().trim().min(1).max(240))
  .max(12)
  .optional()
  .default([]);

const topicField = z.string().trim().min(2).max(2000);
const languageField = z.enum(["ru", "en", "be"]).default("ru");
const slidesCountField = z.number().int().min(1).max(20).default(6);
const styleNameField = z.string().trim().min(1).max(80).optional().nullable();
const brandField = z.string().trim().max(240).optional().nullable();
const brandKitIdField = z.string().trim().min(1).max(64).optional().nullable();
const assetIdsField = z
  .array(z.string().trim().min(1).max(64))
  .max(8)
  .optional()
  .default([]);

export const generateFromPromptSchema = z.object({
  topic: topicField,
  title: z.string().trim().min(1).max(120),
  language: z.string().trim().min(2).max(8).default("ru"),
  slidesCount: slidesCountField,
  styleName: styleNameField,
  brand: brandField,
  brandKitId: brandKitIdField,
  isPublic: z.boolean().default(false),
  questions: clarifyingAnswersField,
});

/** Caller-facing input (defaults applied in safeParse). */
export type GenerateFromPromptInput = z.input<typeof generateFromPromptSchema>;

export const finishGenerateCanvasSchema = z.object({
  canvasId: z.string().trim().min(1),
  topic: topicField,
  title: z.string().trim().min(1).max(120).optional(),
  language: z.string().trim().min(2).max(8).default("ru"),
  slidesCount: slidesCountField,
  styleName: styleNameField,
  brand: brandField,
  brandKitId: brandKitIdField,
  assetIds: assetIdsField,
  publicWorkId: z.string().trim().min(1).max(80).optional().nullable(),
  questions: clarifyingAnswersField,
});

export type FinishGenerateCanvasInput = z.input<
  typeof finishGenerateCanvasSchema
>;

/** Editor chat: analyze topic + chip answers. */
export const analyzeChatTopicSchema = z.object({
  canvasId: z.string().trim().min(1),
  sessionId: z.string().trim().min(1),
  topic: z.string().trim().max(2000).default(""),
  language: languageField,
  answers: clarifyingAnswersField,
  styleName: styleNameField,
  /** Chat bubble text; defaults to topic. Use for clarifying answers so topic isn't duplicated. */
  userContent: z.string().trim().min(1).max(2000).optional(),
  /** When true, stores user row as a clarifying answer (hidden bubble in UI). */
  clarifyingAnswer: z.boolean().optional().default(false),
  /** When true, skip extra AI questions and mark the brief ready. */
  skipQuestions: z.boolean().optional().default(false),
  /** Idempotency key for retries of the same analyze call. */
  requestId: z.string().trim().min(1).max(200).optional(),
});

export type AnalyzeChatTopicInput = z.input<typeof analyzeChatTopicSchema>;

/** Editor chat: generate carousel from topic + chip answers. */
export const generateChatCarouselSchema = z.object({
  canvasId: z.string().trim().min(1),
  sessionId: z.string().trim().min(1),
  topic: z.string().trim().max(2000).default(""),
  language: languageField,
  styleName: styleNameField,
  brand: brandField,
  brandKitId: brandKitIdField,
  assetIds: assetIdsField,
  publicWorkId: z.string().trim().min(1).max(80).optional().nullable(),
  slidesCount: slidesCountField,
  /** Answers for `/generate` (`field=value` or free text). */
  answers: clarifyingAnswersField,
  /** Extra free-text rules mixed into the generate prompt. */
  questions: clarifyingAnswersField,
  /** Follow-up / regenerate: replace the last generated slides in place. */
  replaceLastGeneration: z.boolean().optional().default(false),
  /** Replace only these frame ids, leaving the rest of the canvas untouched. */
  replaceFrameIds: z
    .array(z.string().trim().min(1).max(120))
    .max(20)
    .optional()
    .default([]),
  /** Patch only these object ids inside the replaced slides. */
  replaceObjectIds: z
    .array(z.string().trim().min(1).max(120))
    .max(40)
    .optional()
    .default([]),
  /** Human-readable selection scope for the generator. */
  selection: z.string().trim().max(2000).optional().nullable(),
  /** Idempotency key for retries of the same generate call. */
  requestId: z.string().trim().min(1).max(200).optional(),
});

export type GenerateChatCarouselInput = z.input<
  typeof generateChatCarouselSchema
>;

export const generateChatMediaSchema = z.object({
  canvasId: z.string().trim().min(1),
  sessionId: z.string().trim().min(1),
  prompt: topicField,
  kind: z.enum(["image", "video"]).default("image"),
  model: z.string().trim().min(1).max(120).optional().nullable(),
  aspectRatio: z.string().trim().min(1).max(16).optional().nullable(),
  resolution: z.string().trim().min(1).max(16).optional().nullable(),
  duration: z.number().int().min(1).max(30).optional().nullable(),
  n: z.number().int().min(1).max(4).optional().default(1),
});

export type GenerateChatMediaInput = z.input<typeof generateChatMediaSchema>;

export const pollChatMediaVideoSchema = z.object({
  jobId: z.string().trim().min(1).max(200),
  canvasId: z.string().trim().min(1).optional(),
  sessionId: z.string().trim().min(1).optional(),
  prompt: z.string().trim().max(2000).optional(),
});

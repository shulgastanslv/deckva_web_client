import { z } from "zod";

const questionsField = z
  .array(z.string().trim().min(1).max(240))
  .max(12)
  .default([]);

export const generateFromPromptSchema = z.object({
  topic: z.string().trim().min(2).max(2000),
  title: z.string().trim().min(1).max(120),
  language: z.string().trim().min(2).max(8).default("ru"),
  slidesCount: z.number().int().min(1).max(20).default(6),
  styleName: z.string().trim().min(1).max(80).optional().nullable(),
  brand: z.string().trim().max(80).optional().nullable(),
  isPublic: z.boolean().default(false),
  questions: questionsField,
});

export type GenerateFromPromptInput = z.infer<typeof generateFromPromptSchema>;

export const finishGenerateCanvasSchema = z.object({
  canvasId: z.string().trim().min(1),
  topic: z.string().trim().min(2).max(2000),
  title: z.string().trim().min(1).max(120).optional(),
  language: z.string().trim().min(2).max(8).default("ru"),
  slidesCount: z.number().int().min(1).max(20).default(6),
  styleName: z.string().trim().min(1).max(80).optional().nullable(),
  brand: z.string().trim().max(80).optional().nullable(),
  questions: questionsField,
});

export type FinishGenerateCanvasInput = z.infer<
  typeof finishGenerateCanvasSchema
>;

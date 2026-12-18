import { z } from "zod";

import { PersonalStyleKind } from "@/lib/studio/chat-types";

export const personalStyleKindSchema = z.enum([
  PersonalStyleKind.Carousel,
  PersonalStyleKind.Image,
  PersonalStyleKind.Video,
]);

const commandAliasSchema = z
  .string()
  .trim()
  .max(40)
  .regex(/^[a-z0-9_-]*$/i)
  .optional()
  .nullable();

export const createPersonalStyleSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(400).optional().nullable(),
  prompt: z.string().trim().min(2).max(4000),
  kind: personalStyleKindSchema.default(PersonalStyleKind.Carousel),
  styleName: z.string().trim().min(1).max(80).optional().nullable(),
  slidesCount: z.number().int().min(1).max(20).optional().default(6),
  brandHandle: z.string().trim().max(80).optional().nullable(),
  command: commandAliasSchema,
  favorite: z.boolean().optional().default(false),
});

export const updatePersonalStyleSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(400).optional().nullable(),
  prompt: z.string().trim().min(2).max(4000).optional(),
  kind: personalStyleKindSchema.optional(),
  styleName: z.string().trim().min(1).max(80).optional().nullable(),
  slidesCount: z.number().int().min(1).max(20).optional(),
  brandHandle: z.string().trim().max(80).optional().nullable(),
  command: commandAliasSchema,
  favorite: z.boolean().optional(),
});

export const personalStyleIdSchema = z.object({
  id: z.string().trim().min(1),
});

export type CreatePersonalStyleInput = z.input<typeof createPersonalStyleSchema>;
export type UpdatePersonalStyleInput = z.input<typeof updatePersonalStyleSchema>;

import { z } from "zod";

export const createEmptyCanvasSchema = z.object({
  title: z.string().trim().min(1).max(120),
  isPublic: z.boolean(),
});

export type CreateEmptyCanvasInput = z.infer<typeof createEmptyCanvasSchema>;

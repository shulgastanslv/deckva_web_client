import { z } from "zod";

export const canvasNameSchema = z.object({
  title: z.string().trim().min(1).max(120),
});

export type CanvasNameValues = z.infer<typeof canvasNameSchema>;

export const profileNameSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export type ProfileNameValues = z.infer<typeof profileNameSchema>;

export const folderNameSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export type FolderNameValues = z.infer<typeof folderNameSchema>;

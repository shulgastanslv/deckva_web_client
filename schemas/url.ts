import { z } from "zod";

export const worksFilterSchema = z.enum([
  "all",
  "canvas",
  "frame",
  "element",
  "asset",
]);

export type WorksFilter = z.infer<typeof worksFilterSchema>;

export const assetsNavSchema = z.enum(["mine", "all", "graphics", "favorites"]);

export const urlQuerySchema = z.string().trim().max(200).optional().default("");

export const archivedFlagSchema = z
  .enum(["0", "1", "true", "false"])
  .optional()
  .transform((value) => value === "1" || value === "true");

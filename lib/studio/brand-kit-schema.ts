import { z } from "zod";

const hexColor = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Invalid color");

export const brandColorsSchema = z.object({
  bg: hexColor,
  text: hexColor,
  accent: hexColor,
  surface: hexColor,
});

export const brandFontsSchema = z.object({
  display: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(80),
});

const dataUrlImage = z
  .string()
  .min(32)
  .max(3_600_000)
  .refine(
    (value) =>
      /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(value) ||
      /^data:image\/svg\+xml,/i.test(value),
    "Invalid image",
  );

/**
 * Deckva default brand — Gamma-like soft studio: mist canvas, deep ink,
 * electric blue accent, clean white cards. Manrope only (product font).
 */
export const DEFAULT_BRAND_COLORS = {
  bg: "#F4F6FB",
  text: "#0B1220",
  accent: "#2F5BFF",
  surface: "#FFFFFF",
} as const;

export const DEFAULT_BRAND_FONTS = {
  display: "Manrope",
  body: "Manrope",
} as const;

export const createBrandKitSchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const updateBrandKitSchema = z.object({
  id: z.string().cuid(),
  name: z.string().trim().min(1).max(120).optional(),
  colors: brandColorsSchema.optional(),
  fonts: brandFontsSchema.optional(),
  logos: z.array(dataUrlImage).max(24).optional(),
  imagery: z.array(dataUrlImage).max(24).optional(),
});

export const deleteBrandKitSchema = z.object({
  id: z.string().cuid(),
});

export type BrandColors = z.infer<typeof brandColorsSchema>;
export type BrandFonts = z.infer<typeof brandFontsSchema>;

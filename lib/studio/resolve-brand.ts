import { prisma } from "@/lib/prisma";
import type { AiBrandKitPayload } from "@/lib/ai/brand";
import {
  brandColorsSchema,
  brandFontsSchema,
} from "@/lib/studio/brand-kit-schema";

/**
 * Short handle only — never dump colors/fonts into the brand string
 * (that was leaking onto every carousel slide).
 */
export async function resolveBrandForUser(
  userId: string,
  brand: string | null | undefined,
  brandKitId?: string | null,
): Promise<string | null> {
  if (brandKitId?.trim()) {
    const selected = await prisma.brandKit.findFirst({
      where: { id: brandKitId.trim(), userId, trashedAt: null },
      select: { name: true },
    });
    if (selected?.name?.trim()) return selected.name.trim().slice(0, 80);
  }

  const explicit = brand?.trim();
  if (!explicit) return null;
  // Strip accidental kit dumps from older clients.
  if (/colors\s+/i.test(explicit) || /fonts\s+/i.test(explicit)) {
    const head = explicit.split(" — ")[0]?.trim();
    return head && !/colors/i.test(head) ? head.slice(0, 80) : null;
  }
  return explicit.slice(0, 80);
}

/** Structured kit for `POST /brand/apply` — only when the user opted in. */
export async function loadBrandKitPayload(
  userId: string,
  brandKitId?: string | null,
): Promise<AiBrandKitPayload | null> {
  if (!brandKitId?.trim()) return null;
  const kit = await prisma.brandKit.findFirst({
    where: { id: brandKitId.trim(), userId, trashedAt: null },
    select: { name: true, colors: true, fonts: true },
  });
  if (!kit?.name?.trim()) return null;
  const colors = brandColorsSchema.safeParse(kit.colors);
  const fonts = brandFontsSchema.safeParse(kit.fonts);
  if (!colors.success || !fonts.success) return null;
  return {
    name: kit.name.trim().slice(0, 80),
    colors: colors.data,
    fonts: fonts.data,
  };
}

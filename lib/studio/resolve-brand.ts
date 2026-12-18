import { prisma } from "@/lib/prisma";
import {
  brandColorsSchema,
  brandFontsSchema,
} from "@/lib/studio/brand-kit-schema";

function formatBrandKitHint(kit: {
  name: string;
  colors: unknown;
  fonts: unknown;
}): string {
  const name = kit.name.trim().slice(0, 80);
  const colors = brandColorsSchema.safeParse(kit.colors);
  const fonts = brandFontsSchema.safeParse(kit.fonts);
  const parts: string[] = [name];
  if (colors.success) {
    parts.push(
      `colors bg ${colors.data.bg}, text ${colors.data.text}, accent ${colors.data.accent}, surface ${colors.data.surface}`,
    );
  }
  if (fonts.success) {
    parts.push(
      `fonts display ${fonts.data.display}, body ${fonts.data.body}`,
    );
  }
  return parts.join(" — ").slice(0, 240);
}

/**
 * Prefer an explicit brand string; else the user's selected / latest brand kit
 * with palette + type hints for generation.
 */
export async function resolveBrandForUser(
  userId: string,
  brand: string | null | undefined,
  brandKitId?: string | null,
): Promise<string | null> {
  if (brandKitId?.trim()) {
    const selected = await prisma.brandKit.findFirst({
      where: { id: brandKitId.trim(), userId },
      select: { name: true, colors: true, fonts: true },
    });
    if (selected?.name?.trim()) return formatBrandKitHint(selected);
  }

  const explicit = brand?.trim();
  if (explicit) return explicit.slice(0, 80);

  const kit = await prisma.brandKit.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: { name: true, colors: true, fonts: true },
  });
  if (!kit?.name?.trim()) return null;
  return formatBrandKitHint(kit);
}

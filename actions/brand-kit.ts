"use server";

import type { ActionResult } from "@/lib/action-result";
import { CacheTag } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import {
  brandColorsSchema,
  brandFontsSchema,
  createBrandKitSchema,
  DEFAULT_BRAND_COLORS,
  DEFAULT_BRAND_FONTS,
  deleteBrandKitSchema,
  updateBrandKitSchema,
  type BrandColors,
  type BrandFonts,
} from "@/lib/studio/brand-kit-schema";
import { createPersonalStyle } from "@/actions/personal-styles";
import type { PersonalStyleDto } from "@/actions/personal-styles";
import type { Prisma } from "@/lib/generated/prisma/client";

export type BrandKitListItem = {
  id: string;
  name: string;
  colors: BrandColors;
  fonts: BrandFonts;
  logos: string[];
  imagery: string[];
  createdAt: string;
  updatedAt: string;
};

function parseColors(value: unknown): BrandColors {
  const parsed = brandColorsSchema.safeParse(value);
  return parsed.success ? parsed.data : { ...DEFAULT_BRAND_COLORS };
}

function parseFonts(value: unknown): BrandFonts {
  const parsed = brandFontsSchema.safeParse(value);
  return parsed.success ? parsed.data : { ...DEFAULT_BRAND_FONTS };
}

function mapBrand(row: {
  id: string;
  name: string;
  colors: unknown;
  fonts: unknown;
  logos: string[];
  imagery: string[];
  createdAt: Date;
  updatedAt: Date;
}): BrandKitListItem {
  return {
    id: row.id,
    name: row.name,
    colors: parseColors(row.colors),
    fonts: parseFonts(row.fonts),
    logos: row.logos,
    imagery: row.imagery,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listBrandKits(): Promise<
  ActionResult<{ brands: BrandKitListItem[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const rows = await prisma.brandKit.findMany({
      where: { userId, trashedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 50,
    });

    return { success: true, brands: rows.map(mapBrand) };
  } catch (err) {
    console.error("listBrandKits error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function createBrandKit(
  input: z.infer<typeof createBrandKitSchema>,
): Promise<ActionResult<{ brand: BrandKitListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = createBrandKitSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const count = await prisma.brandKit.count({
      where: { userId, trashedAt: null },
    });
    if (count >= 20) {
      return { success: false, error: messages.errors.generic };
    }

    const row = await prisma.brandKit.create({
      data: {
        userId,
        name: parsed.data.name,
        colors: DEFAULT_BRAND_COLORS as Prisma.InputJsonValue,
        fonts: DEFAULT_BRAND_FONTS as Prisma.InputJsonValue,
        logos: [],
        imagery: [],
      },
    });

    touchStudioCache(CacheTag.brandKits);
    return { success: true, brand: mapBrand(row) };
  } catch (err) {
    console.error("createBrandKit error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function updateBrandKit(
  input: z.infer<typeof updateBrandKitSchema>,
): Promise<ActionResult<{ brand: BrandKitListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = updateBrandKitSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const existing = await prisma.brandKit.findFirst({
      where: { id: parsed.data.id, userId, trashedAt: null },
      select: { id: true },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }

    const data: Prisma.BrandKitUpdateInput = {};
    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.colors !== undefined) {
      data.colors = parsed.data.colors as Prisma.InputJsonValue;
    }
    if (parsed.data.fonts !== undefined) {
      data.fonts = parsed.data.fonts as Prisma.InputJsonValue;
    }
    if (parsed.data.logos !== undefined) data.logos = parsed.data.logos;
    if (parsed.data.imagery !== undefined) data.imagery = parsed.data.imagery;

    const row = await prisma.brandKit.update({
      where: { id: parsed.data.id },
      data,
    });

    touchStudioCache(CacheTag.brandKits);
    return { success: true, brand: mapBrand(row) };
  } catch (err) {
    console.error("updateBrandKit error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteBrandKit(
  input: z.infer<typeof deleteBrandKitSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = deleteBrandKitSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const existing = await prisma.brandKit.findFirst({
      where: { id: parsed.data.id, userId, trashedAt: null },
      select: { id: true },
    });
    if (!existing) {
      return { success: false, error: messages.errors.generic };
    }

    await prisma.brandKit.update({
      where: { id: parsed.data.id },
      data: { trashedAt: new Date() },
    });
    touchStudioCache(CacheTag.brandKits);
    return { success: true };
  } catch (err) {
    console.error("deleteBrandKit error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const saveBrandKitAsSkillSchema = z.object({
  id: z.string().trim().min(1),
});

export async function saveBrandKitAsSkill(
  input: z.infer<typeof saveBrandKitAsSkillSchema>,
): Promise<ActionResult<{ style: PersonalStyleDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = saveBrandKitAsSkillSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const brand = await prisma.brandKit.findFirst({
      where: { id: parsed.data.id, userId, trashedAt: null },
    });
    if (!brand) {
      return { success: false, error: messages.errors.generic };
    }

    const mapped = mapBrand(brand);
    const slug = mapped.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);
    const prompt = [
      `Brand kit: ${mapped.name}`,
      `Colors: bg ${mapped.colors.bg}, text ${mapped.colors.text}, accent ${mapped.colors.accent}, surface ${mapped.colors.surface}`,
      `Fonts: display ${mapped.fonts.display}, body ${mapped.fonts.body}`,
      mapped.logos.length ? `Logos: ${mapped.logos.length}` : "",
      mapped.imagery.length ? `Imagery: ${mapped.imagery.length}` : "",
      "Use this brand kit for colors, type, and visual tone.",
    ]
      .filter(Boolean)
      .join("\n");

    touchStudioCache(CacheTag.brandKits, CacheTag.personalStyles);
    return createPersonalStyle({
      name: mapped.name.slice(0, 80),
      description: `Brand kit skill for ${mapped.name}`.slice(0, 400),
      prompt,
      kind: "CAROUSEL",
      brandHandle: mapped.name.slice(0, 80),
      command: slug || null,
      favorite: true,
    });
  } catch (err) {
    console.error("saveBrandKitAsSkill error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

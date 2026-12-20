"use server";

import type { ActionResult } from "@/lib/action-result";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { CacheTag } from "@/lib/keys";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { touchStudioCache } from "@/lib/server/revalidate";
import {
  createPersonalStyleSchema,
  personalStyleIdSchema,
  updatePersonalStyleSchema,
  type CreatePersonalStyleInput,
  type UpdatePersonalStyleInput,
} from "@/lib/studio/personal-style-schema";

export type PersonalStyleDto = {
  id: string;
  name: string;
  description: string | null;
  prompt: string;
  kind: "CAROUSEL" | "IMAGE" | "VIDEO";
  styleName: string | null;
  slidesCount: number;
  brandHandle: string | null;
  command: string | null;
  favorite: boolean;
  updatedAt: string;
};

function toDto(row: {
  id: string;
  name: string;
  description: string | null;
  prompt: string;
  kind: "CAROUSEL" | "IMAGE" | "VIDEO";
  styleName: string | null;
  slidesCount: number;
  brandHandle: string | null;
  command: string | null;
  favorite: boolean;
  updatedAt: Date;
}): PersonalStyleDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    prompt: row.prompt,
    kind: row.kind,
    styleName: row.styleName,
    slidesCount: row.slidesCount,
    brandHandle: row.brandHandle,
    command: row.command,
    favorite: row.favorite,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listPersonalStyles(): Promise<
  ActionResult<{ styles: PersonalStyleDto[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const rows = await prisma.personalStyle.findMany({
      where: { userId, trashedAt: null },
      orderBy: [{ favorite: "desc" }, { updatedAt: "desc" }],
    });
    return { success: true, styles: rows.map(toDto) };
  } catch (err) {
    console.error("listPersonalStyles error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function createPersonalStyle(
  input: CreatePersonalStyleInput,
): Promise<ActionResult<{ style: PersonalStyleDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = createPersonalStyleSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.nameRequired };
    }

    const command = parsed.data.command?.trim() || null;
    const row = await prisma.personalStyle.create({
      data: {
        userId,
        name: parsed.data.name,
        description: parsed.data.description?.trim() || null,
        prompt: parsed.data.prompt,
        kind: parsed.data.kind,
        styleName: parsed.data.styleName?.trim() || null,
        slidesCount: parsed.data.slidesCount ?? 6,
        brandHandle: parsed.data.brandHandle?.trim() || null,
        command,
        favorite: parsed.data.favorite ?? false,
      },
    });
    touchStudioCache(CacheTag.personalStyles);
    return { success: true, style: toDto(row) };
  } catch (err) {
    console.error("createPersonalStyle error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function updatePersonalStyle(
  input: UpdatePersonalStyleInput,
): Promise<ActionResult<{ style: PersonalStyleDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = updatePersonalStyleSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.nameRequired };
    }

    const existing = await prisma.personalStyle.findFirst({
      where: { id: parsed.data.id, userId, trashedAt: null },
      select: { id: true },
    });
    if (!existing) {
      return { success: false, error: messages.errors.folderNotFound };
    }

    const data: {
      name?: string;
      description?: string | null;
      prompt?: string;
      kind?: "CAROUSEL" | "IMAGE" | "VIDEO";
      styleName?: string | null;
      slidesCount?: number;
      brandHandle?: string | null;
      command?: string | null;
      favorite?: boolean;
    } = {};
    if (parsed.data.name != null) data.name = parsed.data.name;
    if (parsed.data.description !== undefined) {
      data.description = parsed.data.description?.trim() || null;
    }
    if (parsed.data.prompt != null) data.prompt = parsed.data.prompt;
    if (parsed.data.kind != null) data.kind = parsed.data.kind;
    if (parsed.data.styleName !== undefined) {
      data.styleName = parsed.data.styleName?.trim() || null;
    }
    if (parsed.data.slidesCount != null) data.slidesCount = parsed.data.slidesCount;
    if (parsed.data.brandHandle !== undefined) {
      data.brandHandle = parsed.data.brandHandle?.trim() || null;
    }
    if (parsed.data.command !== undefined) {
      data.command = parsed.data.command?.trim() || null;
    }
    if (parsed.data.favorite != null) data.favorite = parsed.data.favorite;

    const row = await prisma.personalStyle.update({
      where: { id: existing.id },
      data,
    });
    touchStudioCache(CacheTag.personalStyles);
    return { success: true, style: toDto(row) };
  } catch (err) {
    console.error("updatePersonalStyle error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deletePersonalStyle(
  input: z.infer<typeof personalStyleIdSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = personalStyleIdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const result = await prisma.personalStyle.updateMany({
      where: { id: parsed.data.id, userId, trashedAt: null },
      data: { trashedAt: new Date() },
    });
    if (result.count === 0) {
      return { success: false, error: messages.errors.folderNotFound };
    }
    touchStudioCache(CacheTag.personalStyles);
    return { success: true };
  } catch (err) {
    console.error("deletePersonalStyle error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function togglePersonalStyleFavorite(
  input: z.infer<typeof personalStyleIdSchema>,
): Promise<ActionResult<{ style: PersonalStyleDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = personalStyleIdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const existing = await prisma.personalStyle.findFirst({
      where: { id: parsed.data.id, userId, trashedAt: null },
    });
    if (!existing) {
      return { success: false, error: messages.errors.folderNotFound };
    }

    const row = await prisma.personalStyle.update({
      where: { id: existing.id },
      data: { favorite: !existing.favorite },
    });
    touchStudioCache(CacheTag.personalStyles);
    return { success: true, style: toDto(row) };
  } catch (err) {
    console.error("togglePersonalStyleFavorite error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

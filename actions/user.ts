"use server";

import type { ActionResult } from "@/lib/action-result";
import { CacheTag } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";
import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { deleteAccountSchema, updateProfileSchema } from "@/schemas/actions";

export async function getProfile(): Promise<
  ActionResult<{
    name: string | null;
    email: string;
    image: string | null;
  }>
> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        image: true,
      },
    });
    if (!user) return { success: false, error: messages.errors.accountNotFound };

    return {
      success: true,
      name: user.name,
      email: user.email,
      image: user.image,
    };
  } catch (err) {
    console.error("getProfile error:", err);
    return { success: false, error: messages.errors.loadProfile };
  }
}

export async function updateProfile(input: {
  name?: string;
  image?: string | null;
}): Promise<ActionResult<{ name: string | null; image: string | null }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, image: true },
    });
    if (!user) return { success: false, error: messages.errors.accountNotFound };

    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.enterName };
    }

    const data: { name?: string; image?: string | null } = {};

    if (typeof parsed.data.name === "string") {
      data.name = parsed.data.name;
    }

    if (parsed.data.image === null) {
      data.image = null;
    } else if (typeof parsed.data.image === "string") {
      const image = parsed.data.image.trim();
      const isRemote = /^https?:\/\//i.test(image);
      const isData = /^data:image\/(png|jpe?g|webp);base64,/i.test(image);
      if (!isRemote && !isData) {
        return { success: false, error: messages.errors.readAvatar };
      }
      if (isData && image.length > 450_000) {
        return { success: false, error: messages.errors.assetTooLarge };
      }
      data.image = image;
    }

    if (Object.keys(data).length === 0) {
      return { success: false, error: messages.errors.nothingToUpdate };
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { name: true, image: true },
    });

    touchStudioCache(CacheTag.profile);
    return { success: true, name: updated.name, image: updated.image };
  } catch (err) {
    console.error("updateProfile error:", err);
    return { success: false, error: messages.errors.updateProfile };
  }
}

export async function deleteAccount(input: {
  confirm: string;
}): Promise<ActionResult> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = deleteAccountSchema.safeParse(input);
    if (!parsed.success || parsed.data.confirm.toUpperCase() !== "DELETE") {
      return { success: false, error: "Type DELETE to confirm" };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) return { success: false, error: messages.errors.accountNotFound };

    await prisma.user.delete({ where: { id: user.id } });
    touchStudioCache(CacheTag.profile);
    return { success: true };
  } catch (err) {
    console.error("deleteAccount error:", err);
    return { success: false, error: messages.errors.deleteAccount };
  }
}

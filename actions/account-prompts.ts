"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import {
  ACQUISITION_SOURCES,
  PRODUCT_RATING_AFTER,
} from "@/lib/account/prompts";
import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";

export type AccountPromptsState = {
  askAcquisition: boolean;
  askRating: boolean;
};

const acquisitionSchema = z.object({
  source: z.enum(ACQUISITION_SOURCES),
  note: z.string().trim().max(240).optional(),
});

const ratingSchema = z.object({
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().max(2000).optional(),
});

export async function getAccountPrompts(): Promise<
  ActionResult<AccountPromptsState>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        acquisitionAnsweredAt: true,
        productRatedAt: true,
        ratingDismissedAt: true,
      },
    });
    if (!user) return { success: false, error: messages.errors.signIn };

    const generations = await prisma.generationJob.count({
      where: { userId, status: "SUCCESS" },
    });

    return {
      success: true,
      askAcquisition: user.acquisitionAnsweredAt == null,
      askRating:
        user.acquisitionAnsweredAt != null &&
        user.productRatedAt == null &&
        user.ratingDismissedAt == null &&
        generations >= PRODUCT_RATING_AFTER,
    };
  } catch (err) {
    console.error("getAccountPrompts error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function saveAcquisition(
  input: z.infer<typeof acquisitionSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = acquisitionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        acquisitionSource: parsed.data.source,
        acquisitionNote: parsed.data.note?.trim() || null,
        acquisitionAnsweredAt: new Date(),
      },
    });
    return { success: true };
  } catch (err) {
    console.error("saveAcquisition error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function saveProductRating(
  input: z.infer<typeof ratingSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = ratingSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const note = parsed.data.message?.trim() ?? "";
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          productRating: parsed.data.rating,
          productRatingMessage: note || null,
          productRatedAt: new Date(),
          ratingDismissedAt: null,
        },
      }),
      prisma.feedback.create({
        data: {
          userId,
          reason: "product_rating",
          sentiment: String(parsed.data.rating),
          message: note || `rating:${parsed.data.rating}`,
          attachments: [],
        },
      }),
    ]);
    return { success: true };
  } catch (err) {
    console.error("saveProductRating error:", err);
    return { success: false, error: messages.errors.saveFeedback };
  }
}

export async function dismissProductRating(): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    await prisma.user.update({
      where: { id: userId },
      data: { ratingDismissedAt: new Date() },
    });
    return { success: true };
  } catch (err) {
    console.error("dismissProductRating error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

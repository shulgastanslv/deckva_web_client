"use server";

import { requireUserId } from "@/lib/auth/session";
import {
  submitFeedbackSchema,
  type SubmitFeedbackInput,
} from "@/lib/feedback/submit-schema";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";

type ActionResult = { success: true } | { success: false; error: string };

export async function submitFeedback(
  input: SubmitFeedbackInput,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signInFeedback };

    const parsed = submitFeedbackSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.feedbackEmpty };
    }

    if (parsed.data.message.length > 4000) {
      return { success: false, error: messages.errors.feedbackTooLong };
    }

    await prisma.feedback.create({
      data: {
        userId,
        reason: parsed.data.reason,
        message: parsed.data.message,
      },
    });

    return { success: true };
  } catch (err) {
    console.error("submitFeedback error:", err);
    return { success: false, error: messages.errors.saveFeedback };
  }
}

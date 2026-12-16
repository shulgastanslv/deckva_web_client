"use server";

import { requireUserId } from "@/lib/auth/session";
import {
  consumeGeneration,
  generationBlockedMessage,
  getGenerationEntitlement,
  getGenerationUsageOverview,
  markGenerationFailed,
  markGenerationSucceeded,
  refundGeneration,
} from "@/lib/studio/generations";
import {
  generateCarouselUpstream,
  type GenerateCarouselInput,
  type GenerateCarouselResult,
} from "@/lib/ai/generate";
import {
  AiUpstreamError,
  toSerializableDebug,
  type UpstreamErrorDetail,
} from "@/lib/ai/upstream-error";
import { getMessages, messages } from "@/lib/messages";
import {
  assessGenerationPrompt,
  isTopicAbuseReason,
} from "@/lib/studio/topic-guard";

export type GenerateCarouselActionResult =
  | { success: true; data: GenerateCarouselResult }
  | { success: false; error: string; debug?: UpstreamErrorDetail };

const DEFAULT_MODEL_ID = "google/gemini-2.5-flash-lite";

function actionErrorMessage(error: unknown, fallback: string): string {
  const raw =
    error instanceof Error
      ? error.message.trim()
      : typeof error === "string"
        ? error.trim()
        : "";
  if (!raw) return fallback;
  return raw.replace(/^CORA failed\s*(?:\([^)]*\))?\s*:\s*/i, "").trim() || fallback;
}

function actionDebug(error: unknown): UpstreamErrorDetail | undefined {
  if (error instanceof AiUpstreamError) {
    return toSerializableDebug(error.detail);
  }
  if (error instanceof Error && error.stack) {
    return toSerializableDebug({
      message: error.message,
      stack: error.stack,
    });
  }
  return undefined;
}

/** Daily generations left for UI chips + heatmap history. */
export async function getGenerationStatus() {
  const userId = await requireUserId();
  if (!userId) throw new Error(messages.errors.signIn);
  return getGenerationUsageOverview(userId);
}

/**
 * Gate on the daily generation cap, then call `POST /generate`.
 * Refunds the consume if upstream fails.
 */
export async function generateCarousel(
  input: Omit<GenerateCarouselInput, "userId"> & {
    projectId?: string;
  },
): Promise<GenerateCarouselActionResult> {
  try {
    const userId = await requireUserId();
    if (!userId) {
      return { success: false, error: messages.errors.signIn };
    }

    const catalog = await getMessages();
    const before = await getGenerationEntitlement(userId);
    if (!before.canGenerate) {
      return { success: false, error: generationBlockedMessage() };
    }

    const topic = typeof input.topic === "string" ? input.topic : "";
    const guard = assessGenerationPrompt(topic);
    const slidesCount = input.slidesCount ?? 6;
    const startedAt = Date.now();

    if (guard.ok === false && isTopicAbuseReason(guard.reason)) {
      const consumed = await consumeGeneration(userId, {
        modelId: DEFAULT_MODEL_ID,
        projectId: input.projectId,
        slidesCount,
        aspectRatio: input.aspectRatio,
        language: input.language,
        topic: `[blocked:${guard.reason}] ${topic}`,
      });
      const penalty = catalog.errors.topicAbusePenalty;
      await markGenerationFailed(consumed.eventId, penalty);
      console.warn("[generateCarousel] topic blocked:", guard.reason);
      return { success: false, error: penalty };
    }

    if (guard.ok === false) {
      return {
        success: false,
        error:
          guard.reason === "empty"
            ? catalog.errors.topicRequired
            : catalog.errors.topicInvalid,
      };
    }

    const consumed = await consumeGeneration(userId, {
      modelId: DEFAULT_MODEL_ID,
      projectId: input.projectId,
      slidesCount,
      aspectRatio: input.aspectRatio,
      language: input.language,
      topic,
    });

    try {
      const result = await generateCarouselUpstream({
        topic,
        userId,
        slidesCount,
        language: input.language,
        brand: input.brand,
        handle: input.handle,
        styleName: input.styleName,
        aspectRatio: input.aspectRatio,
      });
      await markGenerationSucceeded(consumed.eventId, Date.now() - startedAt);

      return {
        success: true,
        data: {
          ...result,
          entitlement: await getGenerationEntitlement(userId),
        },
      };
    } catch (error) {
      await refundGeneration(userId, {
        eventId: consumed.eventId,
        error: actionErrorMessage(error, catalog.errors.generateCarousel),
      });
      const message = actionErrorMessage(
        error,
        catalog.errors.generateCarousel,
      );
      console.warn("[generateCarousel] upstream failed:", message);
      return { success: false, error: message, debug: actionDebug(error) };
    }
  } catch (error) {
    const message = actionErrorMessage(
      error,
      messages.errors.generateCarousel,
    );
    console.warn("[generateCarousel] failed:", message);
    return { success: false, error: message, debug: actionDebug(error) };
  }
}

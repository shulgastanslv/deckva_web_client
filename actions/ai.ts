"use server";

import { requireUserId } from "@/lib/auth/session";
import {
  consumeGeneration,
  generationBlockedMessage,
  getGenerationEntitlement,
  getGenerationUsageOverview,
  markGenerationSucceeded,
  refundGeneration,
} from "@/lib/studio/generations";
import {
  generateCarouselUpstream,
  type GenerateCarouselInput,
  type GenerateCarouselResult,
} from "@/lib/ai/generate";
import { editCarouselUpstream } from "@/lib/ai/edit";
import type { EditDocument, EditPatch } from "@/lib/ai/edit-document";
import { listAiModelsUpstream } from "@/lib/ai/models";
import { outlineFromUrlUpstream } from "@/lib/ai/outline";
import type { CarouselOutline, OutlineFromUrlInput } from "@/lib/ai/types";
import {
  AiUpstreamError,
  toSerializableDebug,
  type UpstreamErrorDetail,
} from "@/lib/ai/upstream-error";
import { messages } from "@/lib/messages";

export type GenerateCarouselActionResult =
  | { success: true; data: GenerateCarouselResult }
  | { success: false; error: string; debug?: UpstreamErrorDetail };

function actionErrorMessage(error: unknown, fallback: string): string {
  const raw =
    error instanceof Error
      ? error.message.trim()
      : typeof error === "string"
        ? error.trim()
        : "";
  if (!raw) return fallback;
  // Strip CORA status wrapper so the toast shows the underlying reason.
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

/** Full model catalog — daily generation cap is enforced below. */
export async function listAiModels() {
  const userId = await requireUserId();
  if (!userId) throw new Error(messages.errors.signIn);
  return listAiModelsUpstream();
}

/** Daily generations left for UI chips + heatmap history. */
export async function getGenerationStatus() {
  const userId = await requireUserId();
  if (!userId) throw new Error(messages.errors.signIn);
  return getGenerationUsageOverview(userId);
}

/**
 * Gate on the daily generation cap, then run CORA.
 * Refunds the consume if CORA fails.
 *
 * Returns a result object instead of throwing so production clients get the
 * real message (thrown Server Actions collapse to React #441).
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

    const before = await getGenerationEntitlement(userId);
    if (!before.canGenerate) {
      return { success: false, error: generationBlockedMessage() };
    }

    const modelId = input.modelId?.trim() || "gemini-flash";
    const slidesCount = input.slidesCount ?? 7;
    const startedAt = Date.now();

    const consumed = await consumeGeneration(userId, {
      modelId,
      projectId: input.projectId,
      slidesCount,
      aspectRatio: input.aspectRatio,
      language: input.language,
      topic: input.topic,
    });

    try {
      const result = await generateCarouselUpstream({
        ...input,
        userId,
        modelId,
        slidesCount,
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
        error: actionErrorMessage(error, messages.errors.generateCarousel),
      });
      const message = actionErrorMessage(
        error,
        messages.errors.generateCarousel,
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

export type OutlineFromUrlActionResult =
  | { success: true; data: CarouselOutline }
  | { success: false; error: string; debug?: UpstreamErrorDetail };

/** Fetch article URL → editable slide outline. Does not spend a generation. */
export async function outlineFromUrl(
  input: OutlineFromUrlInput,
): Promise<OutlineFromUrlActionResult> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const url = input.url.trim();
    if (url.length < 8) {
      return { success: false, error: "Paste a full article URL" };
    }
    const data = await outlineFromUrlUpstream({
      ...input,
      url,
      userId,
    });
    return { success: true, data };
  } catch (error) {
    const message = actionErrorMessage(error, "Couldn't build an outline from that link");
    console.warn("[outlineFromUrl] failed:", message);
    return { success: false, error: message, debug: actionDebug(error) };
  }
}

export type EditCarouselActionResult =
  | { success: true; data: EditPatch }
  | { success: false; error: string };

/** Rewrite copy, colors, or type on the open carousel. Does not spend a generation. */
export async function editCarousel(input: {
  instruction: string;
  language: string;
  document: EditDocument;
  modelId?: string;
}): Promise<EditCarouselActionResult> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const instruction = input.instruction.trim();
    if (instruction.length < 2) {
      return { success: false, error: "Describe what should change" };
    }
    const data = await editCarouselUpstream({
      userId,
      instruction,
      language: input.language,
      document: input.document,
      modelId: input.modelId,
    });
    return { success: true, data };
  } catch (error) {
    const message = actionErrorMessage(error, messages.errors.generateCarousel);
    console.warn("[editCarousel] failed:", message);
    return { success: false, error: message };
  }
}

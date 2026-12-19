"use server";

import { z } from "zod";

import { analyzeTopicUpstream } from "@/lib/ai/analyze";
import { applyBrandKitUpstream } from "@/lib/ai/brand";
import { generateCarouselUpstream } from "@/lib/ai/generate";
import {
  generateMediaUpstream,
  mediaResultUrls,
  pollMediaVideoUpstream,
} from "@/lib/ai/media";
import { asRecord } from "@/lib/ai/json";
import { readFabricExport } from "@/lib/ai/read-fabric-doc";
import {
  readSlideImagesAsDataUrls,
  urlToDataUrl,
} from "@/lib/ai/read-slide-images";
import type { GenerateCarouselResult } from "@/lib/ai/types";
import {
  MEDIA_ASSET_MAX_DATA_URL,
  MEDIA_ASSET_MAX_PER_USER,
} from "@/lib/assets/media-asset-schema";
import { requireUserId } from "@/lib/auth/session";
import {
  analyzeChatTopicSchema,
  generateChatCarouselSchema,
  generateChatMediaSchema,
  pollChatMediaVideoSchema,
} from "@/lib/canvas/generate-from-prompt-schema";
import { buildGenerationDocument } from "@/lib/infinity/build-generation-document";
import { stripSkeletonFrames } from "@/lib/infinity/build-skeleton-document";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import {
  mergeGeneratedFrames,
  replaceGeneratedFrames,
  stampGenerationId,
} from "@/lib/infinity/merge-generated-frames";
import {
  emptyInfinityDocument,
  type GenerationHistoryItem,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import {
  loadBrandKitPayload,
  resolveBrandForUser,
} from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";

import type { ChatMessageDto } from "@/actions/chat";
import {
  type ActionResult,
  toMessageDto,
  clearSkeletonCanvas,
  pipelineParseError,
} from "@/actions/chat-generate-shared";

export async function generateChatMedia(
  input: z.input<typeof generateChatMediaSchema>,
): Promise<
  ActionResult<{
    kind: "image" | "video";
    prompt: string;
    model: string;
    previewUrls: string[];
    jobId: string | null;
    status: string | null;
    messageId: string;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = generateChatMediaSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: pipelineParseError(parsed.error.issues, messages),
      };
    }

    const canvas = await prisma.canvas.findFirst({
      where: { id: parsed.data.canvasId, userId },
      select: { id: true },
    });
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const session = await prisma.canvasChatSession.findFirst({
      where: {
        id: parsed.data.sessionId,
        canvasId: canvas.id,
      },
      select: { id: true },
    });
    if (!session) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "user",
        content: parsed.data.prompt,
        meta: {
          kind: "media_prompt",
          mediaKind: parsed.data.kind,
        } as Prisma.InputJsonValue,
      },
    });

    const result = await generateMediaUpstream({
      prompt: parsed.data.prompt,
      kind: parsed.data.kind,
      model: parsed.data.model,
      aspectRatio: parsed.data.aspectRatio,
      resolution: parsed.data.resolution,
      duration: parsed.data.duration,
      n: parsed.data.n,
    });

    const previewUrls =
      result.kind === "image" ? mediaResultUrls(result) : [];

    // Best-effort: stash generated stills into the studio media library.
    if (result.kind === "image" && previewUrls.length > 0) {
      try {
        const existing = await prisma.mediaAsset.count({ where: { userId } });
        let slots = Math.max(0, MEDIA_ASSET_MAX_PER_USER - existing);
        for (const [index, src] of previewUrls.entries()) {
          if (slots <= 0) break;
          const dataUrl = src.startsWith("data:image/")
            ? src
            : /^https?:\/\//i.test(src)
              ? await urlToDataUrl(src)
              : null;
          if (!dataUrl || dataUrl.length > MEDIA_ASSET_MAX_DATA_URL) continue;
          const mime =
            dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
            "image/png";
          await prisma.mediaAsset.create({
            data: {
              userId,
              name: `${parsed.data.prompt.slice(0, 48) || "Generated"} ${index + 1}`,
              dataUrl,
              mimeType: mime.toLowerCase(),
              tags: ["generated"],
            },
          });
          slots -= 1;
        }
      } catch (assetErr) {
        console.error("generateChatMedia asset stash error:", assetErr);
      }
    }

    const assistantRow = await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "generation",
        content: parsed.data.prompt,
        meta: {
          kind: "media",
          mediaKind: result.kind,
          model: result.model,
          previewUrls,
          jobId: result.jobId,
          status: result.status,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: parsed.data.prompt.slice(0, 72),
      },
    });

    return {
      success: true,
      kind: result.kind,
      prompt: result.prompt,
      model: result.model,
      previewUrls,
      jobId: result.jobId,
      status: result.status,
      messageId: assistantRow.id,
    };
  } catch (err) {
    console.error("generateChatMedia error:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.aiUnreachable,
    };
  }
}

export async function pollChatMediaVideo(
  input: z.infer<typeof pollChatMediaVideoSchema>,
): Promise<
  ActionResult<{
    jobId: string;
    status: string | null;
    urls: string[];
    error: unknown;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = pollChatMediaVideoSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const status = await pollMediaVideoUpstream(parsed.data.jobId);
    return {
      success: true,
      jobId: status.jobId,
      status: status.status,
      urls: status.urls,
      error: status.error,
    };
  } catch (err) {
    console.error("pollChatMediaVideo error:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.aiUnreachable,
    };
  }
}

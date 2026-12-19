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
  recoverSessionTopic,
} from "@/actions/chat-generate-shared";

export async function analyzeChatTopic(
  input: z.infer<typeof analyzeChatTopicSchema>,
): Promise<
  ActionResult<{
    message: string;
    suggestions: string[];
    questions: string[];
    field: string | null;
    readyToGenerate: boolean;
    messages: ChatMessageDto[];
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = analyzeChatTopicSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: pipelineParseError(parsed.error.issues, messages),
      };
    }

    const session = await prisma.canvasChatSession.findFirst({
      where: {
        id: parsed.data.sessionId,
        canvasId: parsed.data.canvasId,
        canvas: { userId },
      },
      select: { id: true },
    });
    if (!session) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const topic = await recoverSessionTopic(session.id, parsed.data.topic);
    if (topic.length < 2) {
      return { success: false, error: messages.errors.topicRequired };
    }

    const userContent = parsed.data.userContent?.trim() || topic;
    if (parsed.data.requestId) {
      const previous = await prisma.canvasChatMessage.findFirst({
        where: {
          sessionId: session.id,
          role: "assistant",
        },
        orderBy: { createdAt: "desc" },
        select: { id: true, content: true, meta: true, createdAt: true, role: true },
      });
      const prevMeta =
        previous?.meta && typeof previous.meta === "object"
          ? (previous.meta as { requestId?: string; suggestions?: string[]; questions?: string[]; field?: string | null; readyToGenerate?: boolean })
          : null;
      if (previous && prevMeta?.requestId === parsed.data.requestId) {
        const userPrev = await prisma.canvasChatMessage.findFirst({
          where: { sessionId: session.id, role: "user" },
          orderBy: { createdAt: "desc" },
        });
        return {
          success: true,
          message: previous.content,
          suggestions: prevMeta.suggestions ?? [],
          questions: prevMeta.questions ?? [],
          field: prevMeta.field ?? null,
          readyToGenerate: Boolean(prevMeta.readyToGenerate),
          messages: [
            ...(userPrev ? [toMessageDto(userPrev)] : []),
            toMessageDto(previous),
          ],
        };
      }
    }
    const userRow = await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "user",
        content: userContent,
        meta: {
          ...(parsed.data.clarifyingAnswer ? { kind: "clarifying_answer" } : {}),
          ...(parsed.data.requestId ? { requestId: parsed.data.requestId } : {}),
        } as Prisma.InputJsonValue,
      },
    });

    const upstream = await analyzeTopicUpstream({
      topic,
      language: parsed.data.language,
      answers: parsed.data.answers,
      styleName: parsed.data.styleName ?? null,
    });
    const noOpenQuestions =
      upstream.questions.length === 0 && !upstream.field;
    const result =
      parsed.data.skipQuestions ||
      upstream.readyToGenerate ||
      (parsed.data.answers.length > 0 && noOpenQuestions)
        ? {
            ...upstream,
            readyToGenerate: true,
            questions: [],
            suggestions: [],
            field: null,
          }
        : upstream;

    const assistantContent =
      result.message.trim() ||
      (result.readyToGenerate
        ? messages.infinity.generate.fallbackReady
        : messages.infinity.generate.fallbackClarify);

    const suggestions = result.suggestions;
    const assistantRow = await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "assistant",
        content: assistantContent,
        meta: {
          suggestions,
          questions: result.questions,
          field: result.field,
          readyToGenerate: result.readyToGenerate,
          brief: result.brief,
          requestId: parsed.data.requestId,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: topic.slice(0, 72),
      },
    });

    return {
      success: true,
      message: assistantContent,
      suggestions,
      questions: result.questions,
      field: result.field,
      readyToGenerate: result.readyToGenerate,
      messages: [toMessageDto(userRow), toMessageDto(assistantRow)],
    };
  } catch (err) {
    console.error("analyzeChatTopic error:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.aiUnreachable,
    };
  }
}

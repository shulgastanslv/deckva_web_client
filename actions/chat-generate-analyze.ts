"use server";

import { z } from "zod";

import { analyzeTopicUpstream } from "@/lib/ai/analyze";
import { parseAgentFormat } from "@/lib/ai/formats";
import { requireUserId } from "@/lib/auth/session";
import { analyzeChatTopicSchema } from "@/lib/canvas/generate-from-prompt-schema";
import { sanitizePipelineFields } from "@/lib/studio/generation-pipeline";
import { splitGenerationAssets } from "@/lib/studio/generation-assets";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";

import type { ChatMessageDto } from "@/actions/chat";
import {
  type ActionResult,
  toMessageDto,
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
    format: string;
    messages: ChatMessageDto[];
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = analyzeChatTopicSchema.safeParse(
      sanitizePipelineFields(input),
    );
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
          ? (previous.meta as { requestId?: string; suggestions?: string[]; questions?: string[]; field?: string | null; readyToGenerate?: boolean; format?: unknown })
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
          format: parseAgentFormat(prevMeta.format),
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

    const split = await splitGenerationAssets(
      userId,
      parsed.data.assetIds ?? [],
    );
    const upstream = await analyzeTopicUpstream({
      topic,
      language: parsed.data.language,
      answers: parsed.data.answers,
      styleName: parsed.data.styleName ?? null,
      assets: split.assets,
      references: split.references,
      format: parseAgentFormat(parsed.data.format),
      files: parsed.data.files,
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
          format: result.format,
          suggestedFormats: result.suggestedFormats,
          requestId: parsed.data.requestId,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: (stripSelectedObjectHint(topic) || topic).slice(0, 72),
      },
    });

    touchStudioCache(CacheTag.chats);
    return {
      success: true,
      message: assistantContent,
      suggestions,
      questions: result.questions,
      field: result.field,
      readyToGenerate: result.readyToGenerate,
      format: result.format,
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

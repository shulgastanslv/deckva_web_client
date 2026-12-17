"use server";

import { z } from "zod";

import { analyzeTopicUpstream } from "@/lib/ai/analyze";
import { generateCarouselUpstream } from "@/lib/ai/generate";
import { readFabricExport } from "@/lib/ai/read-fabric-doc";
import { readSlideImagesAsDataUrls } from "@/lib/ai/read-slide-images";
import { requireUserId } from "@/lib/auth/session";
import {
  analyzeChatTopicSchema,
  generateChatCarouselSchema,
} from "@/lib/canvas/generate-from-prompt-schema";
import { buildGenerationDocument } from "@/lib/infinity/build-generation-document";
import { stripSkeletonFrames } from "@/lib/infinity/build-skeleton-document";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import {
  emptyInfinityDocument,
  FRAME_W,
  type GenerationHistoryItem,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { resolveBrandForUser } from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";

import type { ChatMessageDto } from "@/actions/chat";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

const SLIDE_GAP = 80;

function toMessageDto(row: {
  id: string;
  role: string;
  content: string;
  meta: unknown;
  createdAt: Date;
}): ChatMessageDto {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    meta: row.meta,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function analyzeChatTopic(
  input: z.infer<typeof analyzeChatTopicSchema>,
): Promise<
  ActionResult<{
    message: string;
    suggestions: string[];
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
      return { success: false, error: messages.errors.topicRequired };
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

    const userContent =
      parsed.data.userContent?.trim() || parsed.data.topic;
    const userRow = await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "user",
        content: userContent,
        meta: parsed.data.clarifyingAnswer
          ? ({ kind: "clarifying_answer" } as Prisma.InputJsonValue)
          : undefined,
      },
    });

    const result = await analyzeTopicUpstream({
      topic: parsed.data.topic,
      language: parsed.data.language,
      answers: parsed.data.answers,
    });

    const suggestions = result.suggestions.slice(0, 3);
    const assistantRow = await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "assistant",
        content: result.message,
        meta: {
          suggestions,
          readyToGenerate: result.readyToGenerate,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: parsed.data.topic.slice(0, 72),
      },
    });

    return {
      success: true,
      message: result.message,
      suggestions,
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

function maxFrameRight(objects: Record<string, unknown>[]): number {
  let max = 0;
  for (const obj of objects) {
    if (obj.infinityKind !== "frame" && obj.name !== "frame") continue;
    const left = typeof obj.left === "number" ? obj.left : 0;
    const width =
      typeof obj.width === "number" ? obj.width : FRAME_W;
    max = Math.max(max, left + width);
  }
  return max;
}

function mergeGeneratedFrames(
  existing: InfinityDocument,
  generated: InfinityDocument,
): InfinityDocument {
  // Drop dashed placeholders; append after real frames only.
  const base = stripSkeletonFrames(existing).objects;
  const offsetX =
    base.length === 0 ? 0 : maxFrameRight(base) + SLIDE_GAP;

  const shifted = generated.objects.map((obj) => {
    const next = { ...obj };
    if (typeof next.left === "number") next.left = next.left + offsetX;
    return next;
  });

  return {
    ...existing,
    objects: [...base, ...shifted],
    generationHistory: [
      ...(generated.generationHistory ?? []),
      ...(existing.generationHistory ?? []),
    ],
  };
}

async function clearSkeletonCanvas(params: {
  canvasId: string;
  userId: string;
  existing: InfinityDocument;
}): Promise<void> {
  const cleaned = stripSkeletonFrames(params.existing);
  const next =
    cleaned.objects.length === 0 ? emptyInfinityDocument() : cleaned;
  await prisma.canvas.updateMany({
    where: { id: params.canvasId, userId: params.userId },
    data: {
      canvasJSON: next as unknown as Prisma.InputJsonValue,
    },
  });
}

export async function generateChatCarousel(
  input: z.infer<typeof generateChatCarouselSchema>,
): Promise<
  ActionResult<{
    title: string;
    historyItem: GenerationHistoryItem;
    frameCount: number;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = generateChatCarouselSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.topicRequired };
    }

    const canvas = await prisma.canvas.findFirst({
      where: { id: parsed.data.canvasId, userId },
      select: { id: true, title: true, canvasJSON: true },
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

    const existing =
      canvas.canvasJSON &&
      typeof canvas.canvasJSON === "object" &&
      !Array.isArray(canvas.canvasJSON) &&
      (canvas.canvasJSON as { format?: string }).format === "infinity"
        ? (canvas.canvasJSON as unknown as InfinityDocument)
        : emptyInfinityDocument();

    const resolvedBrand = await resolveBrandForUser(
      userId,
      parsed.data.brand,
    );

    let result;
    try {
      result = await generateCarouselUpstream({
        topic: parsed.data.topic,
        language: parsed.data.language,
        slidesCount: parsed.data.slidesCount,
        styleName: parsed.data.styleName ?? null,
        brand: resolvedBrand,
        questions: parsed.data.questions,
      });
    } catch (err) {
      await clearSkeletonCanvas({
        canvasId: canvas.id,
        userId,
        existing,
      });
      throw err;
    }

    const fabric = await readFabricExport(result);
    let generated = fabric ? infinityDocumentFromFabricExport(fabric) : null;

    const previewUrls = result.slidesContent
      .map((s) => s.imageUrl?.trim() ?? "")
      .filter((url) => /^https?:\/\//i.test(url))
      .slice(0, 8);

    if (!generated) {
      if (previewUrls.length > 0) {
        generated = buildGenerationDocument({
          images: previewUrls.map((src) => ({ src })),
        });
      } else {
        const dataUrls = await readSlideImagesAsDataUrls(result);
        if (dataUrls.length > 0) {
          generated = buildGenerationDocument({
            images: dataUrls.map((src) => ({ src })),
          });
        }
      }
    }

    if (!generated) {
      await clearSkeletonCanvas({
        canvasId: canvas.id,
        userId,
        existing,
      });
      return { success: false, error: messages.errors.emptyCarousel };
    }

    const historyItem: GenerationHistoryItem = {
      id: crypto.randomUUID(),
      topic: parsed.data.topic,
      style: result.style,
      language: result.language,
      brand: result.brand,
      createdAt: new Date().toISOString(),
      frameCount: Math.max(
        1,
        generated.objects.filter((o) => o.infinityKind === "frame").length,
      ),
      previewUrls,
    };

    const merged = mergeGeneratedFrames(existing, {
      ...generated,
      generationHistory: [historyItem],
    });

    await prisma.canvas.updateMany({
      where: { id: canvas.id, userId },
      data: {
        canvasJSON: merged as unknown as Prisma.InputJsonValue,
        title: canvas.title || result.title || parsed.data.topic.slice(0, 72),
      },
    });

    await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "generation",
        content: result.title || parsed.data.topic,
        meta: {
          historyItem,
          frameCount: historyItem.frameCount,
          previewUrls,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: parsed.data.topic.slice(0, 72),
      },
    });

    return {
      success: true,
      title: result.title || parsed.data.topic,
      historyItem,
      frameCount: historyItem.frameCount,
    };
  } catch (err) {
    console.error("generateChatCarousel error:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.generateCarousel,
    };
  }
}

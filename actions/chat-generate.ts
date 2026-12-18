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
import { mergeGeneratedFrames } from "@/lib/infinity/merge-generated-frames";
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

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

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
      styleName: parsed.data.styleName ?? null,
    });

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
  input: z.input<typeof generateChatCarouselSchema>,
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
      parsed.data.brandKitId,
    );
    const brandKit = await loadBrandKitPayload(
      userId,
      parsed.data.brandKitId,
    );

    const assetIds = parsed.data.assetIds ?? [];
    let assetUrls: string[] = [];
    if (assetIds.length > 0) {
      const rows = await prisma.mediaAsset.findMany({
        where: { userId, id: { in: assetIds } },
        select: { id: true, dataUrl: true },
      });
      const byId = new Map(rows.map((row) => [row.id, row.dataUrl]));
      assetUrls = assetIds
        .map((id) => byId.get(id))
        .filter((url): url is string => Boolean(url?.trim()))
        .slice(0, 8);
    }

    let result: GenerateCarouselResult;
    try {
      result = await generateCarouselUpstream({
        topic: parsed.data.topic,
        language: parsed.data.language,
        slidesCount: parsed.data.slidesCount,
        styleName: parsed.data.styleName ?? null,
        brand: resolvedBrand,
        answers: parsed.data.answers,
        questions: parsed.data.questions,
        assets: assetUrls,
      });

      if (brandKit) {
        const applied = await applyBrandKitUpstream(
          result.content as Record<string, unknown>,
          brandKit,
        );
        const contentOut = asRecord(applied.content) ?? {};
        const slidesRaw = Array.isArray(contentOut.slides)
          ? contentOut.slides
          : result.slidesContent;
        result = {
          ...result,
          brand: applied.brand ?? brandKit.name,
          content: contentOut as GenerateCarouselResult["content"],
          slidesContent: slidesRaw as GenerateCarouselResult["slidesContent"],
          fabricDoc: applied.fabric ?? result.fabricDoc,
        };
      }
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
      .filter(
        (url) =>
          /^https?:\/\//i.test(url) || /^data:image\//i.test(url),
      )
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
      return { success: false, error: messages.errors.topicRequired };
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

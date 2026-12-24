"use server";

import { z } from "zod";

import { applyBrandKitUpstream } from "@/lib/ai/brand";
import { formatPlacesOnCanvas, formatUsesSlideFrames, parseAgentFormat } from "@/lib/ai/formats";
import { composeGeneratedTextPost } from "@/lib/ai/text-post";
import { generateCarouselUpstream } from "@/lib/ai/generate";
import { mediaResultUrls } from "@/lib/ai/media";
import { splitGenerationAssets } from "@/lib/studio/generation-assets";
import {
  mergePublicWorkLook,
  resolvePublicWorkLook,
} from "@/lib/studio/public-work-look";
import { asRecord } from "@/lib/ai/json";
import { readFabricExport } from "@/lib/ai/read-fabric-doc";
import { readSlideImagesAsDataUrls } from "@/lib/ai/read-slide-images";
import type { GenerateCarouselResult } from "@/lib/ai/types";
import { requireUserId } from "@/lib/auth/session";
import { generateChatCarouselSchema } from "@/lib/canvas/generate-from-prompt-schema";
import { sanitizePipelineFields } from "@/lib/studio/generation-pipeline";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import { buildGenerationDocument, buildTextPostDocument } from "@/lib/infinity/build-generation-document";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import {
  groupIdForFrameIds,
  lastGenerationGroupId,
  mergeGeneratedFrames,
  patchSelectedObjects,
  replaceFramesByIds,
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
import { recordGenerationJob } from "@/lib/admin/jobs";
import {
  assertGenerationAllowed,
  generationLimitMessage,
} from "@/lib/generation-limit";
import {
  loadBrandKitPayload,
  resolveBrandForUser,
} from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag, canvasCacheTag, studioEditorPath } from "@/lib/keys";
import { pushUserNotification } from "@/lib/notifications/push";
import { touchStudioCache } from "@/lib/server/revalidate";
import { withMcpGenerationContext } from "@/lib/mcp/generation-context";

import {
  type ActionResult,
  clearSkeletonCanvas,
  pipelineParseError,
  recoverSessionTopic,
} from "@/actions/chat-generate-shared";

export async function generateChatCarousel(
  input: z.input<typeof generateChatCarouselSchema>,
): Promise<
  ActionResult<{
    title: string;
    historyItem: GenerationHistoryItem;
    frameCount: number;
    sourceUrls: string[];
    format: string;
    caption: string;
    mediaJobId: string | null;
    mediaKind: "image" | "video" | null;
    mediaUrls: string[];
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const quota = await assertGenerationAllowed(userId);
    if (!quota.ok) {
      return {
        success: false,
        error: generationLimitMessage(
          messages.errors.generationLimitReached,
          quota.quota,
        ),
      };
    }

    const parsed = generateChatCarouselSchema.safeParse(
      sanitizePipelineFields(input),
    );
    if (!parsed.success) {
      return {
        success: false,
        error: pipelineParseError(parsed.error.issues, messages),
      };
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

    const topic = await recoverSessionTopic(session.id, parsed.data.topic);
    if (topic.length < 2) {
      return { success: false, error: messages.errors.topicRequired };
    }

    if (parsed.data.requestId) {
      const previous = await prisma.canvasChatMessage.findFirst({
        where: { sessionId: session.id, role: "generation" },
        orderBy: { createdAt: "desc" },
        select: { content: true, meta: true },
      });
      const meta =
        previous?.meta && typeof previous.meta === "object"
          ? (previous.meta as {
              requestId?: string;
              historyItem?: GenerationHistoryItem;
              frameCount?: number;
              sourceUrls?: unknown;
              format?: unknown;
              caption?: unknown;
              mediaJobId?: unknown;
              mediaKind?: unknown;
              mediaUrls?: unknown;
            })
          : null;
      if (previous && meta?.requestId === parsed.data.requestId && meta.historyItem) {
        const sourceUrls = Array.isArray(meta.sourceUrls)
          ? meta.sourceUrls.filter((url): url is string => typeof url === "string")
          : meta.historyItem.previewUrls;
        return {
          success: true,
          title: previous.content,
          historyItem: meta.historyItem,
          frameCount: meta.frameCount ?? meta.historyItem.frameCount,
          sourceUrls,
          format: parseAgentFormat(meta.format, "carousel"),
          caption: typeof meta.caption === "string" ? meta.caption : "",
          mediaJobId:
            typeof meta.mediaJobId === "string" ? meta.mediaJobId : null,
          mediaKind:
            meta.mediaKind === "video" || meta.mediaKind === "image"
              ? meta.mediaKind
              : null,
          mediaUrls: Array.isArray(meta.mediaUrls)
            ? meta.mediaUrls.filter((url): url is string => typeof url === "string")
            : [],
        };
      }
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
    const split = await splitGenerationAssets(userId, assetIds);
    const look = parsed.data.publicWorkId
      ? await resolvePublicWorkLook(userId, parsed.data.publicWorkId)
      : null;
    const lookChoice = mergePublicWorkLook({
      styleName: parsed.data.styleName ?? null,
      references: split.references,
      look,
    });
    const assetUrls = split.assets;
    const references = lookChoice.references;

    const replaceFrameIds = parsed.data.replaceFrameIds ?? [];
    const replaceObjectIds = parsed.data.replaceObjectIds ?? [];
    const slidesCount =
      replaceFrameIds.length > 0
        ? replaceFrameIds.length
        : parsed.data.slidesCount;

    let result: GenerateCarouselResult;
    try {
      result = await generateCarouselUpstream({
        topic: await withMcpGenerationContext(userId, topic),
        language: parsed.data.language,
        slidesCount,
        styleName: lookChoice.styleName,
        brand: resolvedBrand,
        answers: parsed.data.answers,
        questions: parsed.data.questions,
        assets: assetUrls,
        references,
        selection: parsed.data.selection,
        format: parseAgentFormat(parsed.data.format),
        files: parsed.data.files,
        generateMedia: parsed.data.generateMedia,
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

    const outFormat = parseAgentFormat(
      result.format,
      parseAgentFormat(parsed.data.format),
    );
    const postText =
      outFormat === "text" || !formatPlacesOnCanvas(outFormat)
        ? composeGeneratedTextPost({
            title: result.title,
            content: result.content,
            assist: result.assist,
          })
        : "";
    if (!formatPlacesOnCanvas(outFormat)) {
      const post = postText;
      if (post.length < 2) {
        return { success: false, error: messages.errors.emptyCarousel };
      }
      const historyId = crypto.randomUUID();
      const historyItem: GenerationHistoryItem = {
        id: historyId,
        topic,
        style: result.style,
        language: result.language,
        brand: result.brand,
        createdAt: new Date().toISOString(),
        frameCount: 0,
        previewUrls: [],
        groupId: historyId,
      };
      await prisma.canvasChatMessage.create({
        data: {
          sessionId: session.id,
          role: "generation",
          content: post,
          meta: {
            historyItem,
            frameCount: 0,
            previewUrls: [],
            sourceUrls: [],
            requestId: parsed.data.requestId,
            format: outFormat,
            caption: post,
            mediaJobId: null,
            mediaKind: null,
            mediaUrls: [],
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
      await recordGenerationJob({
        userId,
        kind: outFormat,
        status: "SUCCESS",
        topic,
        canvasId: canvas.id,
        modelId: parsed.data.styleName ?? null,
      });
      touchStudioCache(CacheTag.chats);
      return {
        success: true,
        title: result.title,
        historyItem,
        frameCount: 0,
        sourceUrls: [],
        format: outFormat,
        caption: post,
        mediaJobId: null,
        mediaKind: null,
        mediaUrls: [],
      };
    }

    const fabric = await readFabricExport(result);
    let generated = fabric ? infinityDocumentFromFabricExport(fabric) : null;

    const previewUrls = result.slidesContent
      .map((s) => s.imageUrl?.trim() ?? "")
      .filter(
        (url) =>
          /^https?:\/\//i.test(url) || /^data:image\//i.test(url),
      )
      .slice(0, 20);

    if (!generated) {
      if (previewUrls.length > 0) {
        generated = buildGenerationDocument({
          images: previewUrls.map((src) => ({ src })),
          format: outFormat,
          framed: formatUsesSlideFrames(outFormat),
        });
      } else {
        const dataUrls = await readSlideImagesAsDataUrls(result);
        if (dataUrls.length > 0) {
          generated = buildGenerationDocument({
            images: dataUrls.map((src) => ({ src })),
            format: outFormat,
            framed: formatUsesSlideFrames(outFormat),
          });
        }
      }
    }

    const mediaUrls = result.media
      ? mediaResultUrls({
          kind: result.media.kind,
          model: "",
          prompt: topic,
          images: result.media.images,
          jobId: result.media.jobId,
          status: result.media.status,
          pollingUrl: null,
          id: null,
        })
      : [];

    if (!generated && outFormat === "text") {
      const content = asRecord(result.content) ?? {};
      generated = buildTextPostDocument({
        title: typeof content.title === "string" ? content.title : result.title,
        hook: typeof content.hook === "string" ? content.hook : "",
        body: typeof content.body === "string" ? content.body : "",
        cta: typeof content.cta === "string" ? content.cta : "",
        hashtags: Array.isArray(content.hashtags)
          ? content.hashtags.filter((tag): tag is string => typeof tag === "string")
          : result.assist?.hashtags,
      });
      if (generated.objects.length === 0) generated = null;
    }

    if (!generated && result.media?.kind === "image") {
      const imageUrls = mediaUrls.filter(
        (url) => /^https?:\/\//i.test(url) || /^data:image\//i.test(url),
      );
      if (imageUrls.length > 0) {
        generated = buildGenerationDocument({
          images: imageUrls.map((src) => ({ src })),
          format: outFormat,
          framed: formatUsesSlideFrames(outFormat),
        });
      }
    }

    if (outFormat === "text") {
      if (postText.length < 2) {
        await clearSkeletonCanvas({
          canvasId: canvas.id,
          userId,
          existing,
        });
        return { success: false, error: messages.errors.emptyCarousel };
      }
      const hasTextLayer = (generated?.objects ?? []).some((obj) => {
        const type = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
        return type === "textbox" || type === "i-text" || type === "text";
      });
      if (!generated || !hasTextLayer) {
        generated = buildTextPostDocument({ text: postText, format: outFormat });
      }
    }

    const mediaOnlyVideo =
      !generated &&
      (outFormat === "video" || outFormat === "reel") &&
      Boolean(result.media?.jobId || mediaUrls.length > 0);

    if (!generated && !mediaOnlyVideo) {
      await clearSkeletonCanvas({
        canvasId: canvas.id,
        userId,
        existing,
      });
      return { success: false, error: messages.errors.emptyCarousel };
    }

    const framePreviews = (generated?.objects ?? [])
      .filter((object) => object.infinityKind === "frame")
      .map((object) =>
        typeof object.infinityFrameBgSrc === "string"
          ? object.infinityFrameBgSrc.trim()
          : "",
      )
      .filter(
        (url) => /^https?:\/\//i.test(url) || /^data:image\//i.test(url),
      )
      .slice(0, 20);
    const chatPreviews =
      framePreviews.length > 0
        ? framePreviews
        : previewUrls.length > 0
          ? previewUrls
          : mediaUrls;

    const historyId = crypto.randomUUID();
    const groupId =
      replaceFrameIds.length > 0
        ? (groupIdForFrameIds(existing, replaceFrameIds) ??
          lastGenerationGroupId(existing) ??
          historyId)
        : parsed.data.replaceLastGeneration
          ? (lastGenerationGroupId(existing) ?? historyId)
          : historyId;
    const historyItem: GenerationHistoryItem = {
      id: historyId,
      topic,
      style: result.style,
      language: result.language,
      brand: result.brand,
      createdAt: new Date().toISOString(),
      frameCount: generated
        ? Math.max(
            generated.objects.length > 0 ? 1 : 0,
            generated.objects.filter((o) => o.infinityKind === "frame").length,
          )
        : 0,
      previewUrls: chatPreviews,
      groupId,
    };

    let merged: InfinityDocument = {
      ...existing,
      generationHistory: [
        historyItem,
        ...(existing.generationHistory ?? []),
      ],
    };
    if (generated) {
      const stamped = {
        ...generated,
        objects: stampGenerationId(generated.objects, groupId),
        generationHistory: [historyItem],
      };
      if (replaceObjectIds.length > 0 && replaceFrameIds.length > 0) {
        merged = patchSelectedObjects(
          existing,
          stamped,
          replaceFrameIds,
          replaceObjectIds,
        );
      } else if (replaceFrameIds.length > 0) {
        merged = replaceFramesByIds(existing, stamped, replaceFrameIds);
      } else if (parsed.data.replaceLastGeneration) {
        merged = replaceGeneratedFrames(existing, stamped);
      } else {
        merged = mergeGeneratedFrames(existing, stamped);
      }
    }

    const sharedTitle = (
      stripSelectedObjectHint(canvas.title) ||
      stripSelectedObjectHint(result.title) ||
      topic
    ).slice(0, 72);

    await prisma.canvas.updateMany({
      where: { id: canvas.id, userId },
      data: {
        canvasJSON: merged as unknown as Prisma.InputJsonValue,
        title: sharedTitle,
      },
    });

    await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "generation",
        content:
          outFormat === "text"
            ? composeGeneratedTextPost({
                title: result.title,
                content: result.content,
                assist: result.assist,
              })
            : stripSelectedObjectHint(result.title) ||
              stripSelectedObjectHint(topic) ||
              topic,
        meta: {
          historyItem,
          frameCount: historyItem.frameCount,
          previewUrls: chatPreviews,
          sourceUrls: chatPreviews,
          requestId: parsed.data.requestId,
          format: outFormat,
          caption: outFormat === "text" ? postText : (result.assist?.caption ?? ""),
          mediaJobId: result.media?.jobId ?? null,
          mediaKind: result.media?.kind ?? null,
          mediaUrls,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: sharedTitle,
      },
    });

    await recordGenerationJob({
      userId,
      kind: result.format,
      status: "SUCCESS",
      topic,
      canvasId: canvas.id,
      modelId: parsed.data.styleName ?? null,
    });
    touchStudioCache(CacheTag.canvases, canvasCacheTag(canvas.id), CacheTag.chats);
    await pushUserNotification({
      userId,
      kind: "generation",
      title: messages.notify.generationDone.title,
      body: messages.notify.generationDone.body,
      subject: sharedTitle,
      href: studioEditorPath(canvas.id, session.id),
    });
    return {
      success: true,
      title: sharedTitle,
      historyItem,
      frameCount: historyItem.frameCount,
      sourceUrls: chatPreviews,
      format: outFormat,
      caption: outFormat === "text" ? postText : (result.assist?.caption ?? ""),
      mediaJobId: result.media?.jobId ?? null,
      mediaKind: result.media?.kind ?? null,
      mediaUrls,
    };
  } catch (err) {
    console.error("generateChatCarousel error:", err);
    const userId = await requireUserId();
    if (userId) {
      await recordGenerationJob({
        userId,
        kind: "carousel",
        status: "FAILED",
        error: err instanceof Error ? err.message : "generate failed",
      });
    }
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.generateCarousel,
    };
  }
}

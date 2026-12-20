"use server";

import type { ActionResult } from "@/lib/action-result";

import { applyBrandKitUpstream } from "@/lib/ai/brand";
import { generateCarouselUpstream } from "@/lib/ai/generate";
import { splitGenerationAssets } from "@/lib/studio/generation-assets";
import {
  mergePublicWorkLook,
  resolvePublicWorkLook,
} from "@/lib/studio/public-work-look";
import { asRecord } from "@/lib/ai/json";
import { readFabricExport } from "@/lib/ai/read-fabric-doc";
import { readSlideImagesAsDataUrls } from "@/lib/ai/read-slide-images";
import { listAiStylesUpstream, type AiStyleInfo } from "@/lib/ai/styles";
import { resolveCatalogStyles } from "@/lib/studio/ai-style-ids";
import type { GenerateCarouselResult } from "@/lib/ai/types";
import { requireUserId } from "@/lib/auth/session";
import {
  finishGenerateCanvasSchema,
  generateFromPromptSchema,
  type FinishGenerateCanvasInput,
  type GenerateFromPromptInput,
} from "@/lib/canvas/generate-from-prompt-schema";
import {
  buildGenerationDocument,
  draftCanvasTitle,
} from "@/lib/infinity/build-generation-document";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import { stampGenerationId } from "@/lib/infinity/merge-generated-frames";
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
  getGenerationQuota,
} from "@/lib/generation-limit";
import {
  loadBrandKitPayload,
  resolveBrandForUser,
} from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag, canvasCacheTag } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";

export type { GenerateFromPromptInput, FinishGenerateCanvasInput, AiStyleInfo };

function actionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
}

export async function getMyGenerationQuota() {
  const userId = await requireUserId();
  if (!userId) return null;
  const { used, limit, remaining } = await getGenerationQuota(userId);
  return { used, limit, remaining };
}

export async function listAiStyles(): Promise<
  ActionResult<{ styles: AiStyleInfo[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const styles = resolveCatalogStyles(await listAiStylesUpstream());
    return { success: true, styles };
  } catch (error) {
    return {
      success: false,
      error: actionErrorMessage(error, messages.errors.aiUnreachable),
    };
  }
}

/**
 * Create an empty canvas and return immediately so the editor
 * can open while generation runs in the background.
 */
export async function startGenerateCanvas(
  input: GenerateFromPromptInput,
): Promise<ActionResult<{ id: string; title: string; slidesCount: number }>> {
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

    const parsed = generateFromPromptSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.topicRequired };
    }

    const { title, slidesCount, isPublic, topic } = parsed.data;
    const canvasTitle =
      title.trim() ||
      draftCanvasTitle(topic, messages.common.untitledCarousel);

    const canvasJSON = emptyInfinityDocument() as unknown as Prisma.InputJsonValue;

    const canvas = await prisma.canvas.create({
      data: {
        title: canvasTitle,
        isPublic,
        canvasJSON,
        userId,
      },
      select: { id: true, title: true },
    });

    touchStudioCache(CacheTag.canvases, canvasCacheTag(canvas.id));
    return {
      success: true,
      id: canvas.id,
      title: canvas.title,
      slidesCount,
    };
  } catch (err) {
    console.error("startGenerateCanvas error:", err);
    return {
      success: false,
      error: actionErrorMessage(err, messages.errors.createCanvas),
    };
  }
}

async function buildDocumentFromGeneration(input: {
  topic: string;
  language: string;
  slidesCount: number;
  styleName: string | null;
  brand: string | null;
  brandKitId?: string | null;
  userId: string;
  assets?: string[];
  references?: string[];
  questions?: string[];
}): Promise<{
  document: InfinityDocument;
  title: string;
  historyItem: GenerationHistoryItem;
}> {
  let result: GenerateCarouselResult = await generateCarouselUpstream({
    topic: input.topic,
    language: input.language,
    slidesCount: input.slidesCount,
    brand: input.brand,
    styleName: input.styleName,
    questions: input.questions,
    assets: input.assets,
    references: input.references,
  });

  const brandKit = await loadBrandKitPayload(input.userId, input.brandKitId);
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

  const fabric = await readFabricExport(result);
  let document = fabric ? infinityDocumentFromFabricExport(fabric) : null;

  const httpPreviews = result.slidesContent
    .map((slide) => slide.imageUrl?.trim() ?? "")
    .filter(
      (url) =>
        /^https?:\/\//i.test(url) || /^data:image\//i.test(url),
    )
    .slice(0, 8);

  if (!document) {
    if (httpPreviews.length > 0) {
      document = buildGenerationDocument({
        images: httpPreviews.map((src) => ({ src })),
      });
    } else {
      const dataUrls = await readSlideImagesAsDataUrls(result);
      if (dataUrls.length === 0) {
        throw new Error("empty carousel");
      }
      document = buildGenerationDocument({
        images: dataUrls.map((src) => ({ src })),
      });
    }
  }

  const frameCount = Math.max(
    1,
    document.objects.filter(
      (obj) =>
        obj.infinityKind === "frame" ||
        obj.name === "frame" ||
        obj.type === "image",
    ).length || document.objects.length,
  );

  const historyId = crypto.randomUUID();
  const historyItem: GenerationHistoryItem = {
    id: historyId,
    topic: input.topic,
    style: result.style,
    language: result.language,
    brand: result.brand,
    createdAt: new Date().toISOString(),
    frameCount,
    previewUrls: httpPreviews,
    groupId: historyId,
  };

  return {
    document: {
      ...document,
      objects: stampGenerationId(document.objects, historyItem.id),
      generationHistory: [historyItem],
    },
    title: result.title,
    historyItem,
  };
}

/**
 * Run deckva_ai generation and replace the skeleton canvas with editable
 * Fabric objects (preferred) or slide images as a fallback.
 */
export async function finishGenerateCanvas(
  input: FinishGenerateCanvasInput,
): Promise<ActionResult<{ id: string; title: string }>> {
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

    const parsed = finishGenerateCanvasSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.topicRequired };
    }

    const {
      canvasId,
      topic,
      language,
      slidesCount,
      styleName,
      brand,
      questions,
      title: titleOverride,
    } = parsed.data;

    const owned = await prisma.canvas.findFirst({
      where: { id: canvasId, userId },
      select: { id: true, title: true },
    });
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const resolvedBrand = await resolveBrandForUser(
      userId,
      brand,
      parsed.data.brandKitId,
    );

    const assetIds = parsed.data.assetIds ?? [];
    const split = await splitGenerationAssets(userId, assetIds);
    const look = parsed.data.publicWorkId
      ? await resolvePublicWorkLook(userId, parsed.data.publicWorkId)
      : null;
    const merged = mergePublicWorkLook({
      styleName: styleName ?? null,
      references: split.references,
      look,
    });
    const assetUrls = split.assets;
    const references = merged.references;

    let built;
    try {
      built = await buildDocumentFromGeneration({
        topic,
        language,
        slidesCount,
        styleName: merged.styleName,
        brand: resolvedBrand,
        brandKitId: parsed.data.brandKitId,
        userId,
        assets: assetUrls,
        references,
        questions,
      });
    } catch (error) {
      const message = actionErrorMessage(
        error,
        messages.errors.generateCarousel,
      );
      // Drop dashed placeholders so a failed run doesn't leave empty frames.
      await prisma.canvas.updateMany({
        where: { id: canvasId, userId },
        data: {
          canvasJSON: emptyInfinityDocument() as unknown as Prisma.InputJsonValue,
        },
      });
      if (message === "empty carousel") {
        await recordGenerationJob({
          userId,
          kind: "carousel",
          status: "FAILED",
          topic,
          canvasId,
          error: message,
        });
        return { success: false, error: messages.errors.emptyCarousel };
      }
      await recordGenerationJob({
        userId,
        kind: "carousel",
        status: "FAILED",
        topic,
        canvasId,
        error: message,
      });
      return { success: false, error: message };
    }

    const nextTitle =
      titleOverride?.trim() ||
      draftCanvasTitle(
        built.title || topic,
        owned.title || messages.common.untitledCarousel,
      );

    await prisma.canvas.updateMany({
      where: { id: canvasId, userId },
      data: {
        title: nextTitle,
        canvasJSON: built.document as unknown as Prisma.InputJsonValue,
      },
    });

    await recordGenerationJob({
      userId,
      kind: "carousel",
      status: "SUCCESS",
      topic,
      canvasId,
      modelId: styleName ?? null,
    });
    touchStudioCache(CacheTag.canvases, canvasCacheTag(canvasId));
    // Do not return the full document through the Server Action — large nested
    // objects/strings trip React Flight's nesting guard. Client reloads via getCanvas.
    return {
      success: true,
      id: canvasId,
      title: nextTitle,
    };
  } catch (err) {
    console.error("finishGenerateCanvas error:", err);
    return {
      success: false,
      error: actionErrorMessage(err, messages.errors.generateCarousel),
    };
  }
}

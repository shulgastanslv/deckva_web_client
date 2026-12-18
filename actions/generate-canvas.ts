"use server";

import { generateCarouselUpstream } from "@/lib/ai/generate";
import { readFabricExport } from "@/lib/ai/read-fabric-doc";
import { readSlideImagesAsDataUrls } from "@/lib/ai/read-slide-images";
import { listAiStylesUpstream, type AiStyleInfo } from "@/lib/ai/styles";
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
import { buildSkeletonDocument } from "@/lib/infinity/build-skeleton-document";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import {
  emptyInfinityDocument,
  type GenerationHistoryItem,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { resolveBrandForUser } from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";

export type { GenerateFromPromptInput, FinishGenerateCanvasInput, AiStyleInfo };

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

function actionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
}

export async function listAiStyles(): Promise<
  ActionResult<{ styles: AiStyleInfo[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const styles = await listAiStylesUpstream();
    return { success: true, styles };
  } catch (error) {
    return {
      success: false,
      error: actionErrorMessage(error, messages.errors.aiUnreachable),
    };
  }
}

/**
 * Create a canvas with skeleton frames and return immediately so the editor
 * can open while generation runs in the background.
 */
export async function startGenerateCanvas(
  input: GenerateFromPromptInput,
): Promise<ActionResult<{ id: string; title: string; slidesCount: number }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = generateFromPromptSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.topicRequired };
    }

    const { title, slidesCount, isPublic, topic } = parsed.data;
    const canvasTitle =
      title.trim() ||
      draftCanvasTitle(topic, messages.common.untitledCarousel);

    const canvasJSON = buildSkeletonDocument(
      slidesCount,
    ) as unknown as Prisma.InputJsonValue;

    const canvas = await prisma.canvas.create({
      data: {
        title: canvasTitle,
        isPublic,
        canvasJSON,
        userId,
      },
      select: { id: true, title: true },
    });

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
  questions?: string[];
}): Promise<{
  document: InfinityDocument;
  title: string;
  historyItem: GenerationHistoryItem;
}> {
  const result = await generateCarouselUpstream({
    topic: input.topic,
    language: input.language,
    slidesCount: input.slidesCount,
    brand: input.brand,
    styleName: input.styleName,
    questions: input.questions,
  });

  const fabric = await readFabricExport(result);
  let document = fabric ? infinityDocumentFromFabricExport(fabric) : null;

  const httpPreviews = result.slidesContent
    .map((slide) => slide.imageUrl?.trim() ?? "")
    .filter((url) => /^https?:\/\//i.test(url))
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

  const historyItem: GenerationHistoryItem = {
    id: crypto.randomUUID(),
    topic: input.topic,
    style: result.style,
    language: result.language,
    brand: result.brand,
    createdAt: new Date().toISOString(),
    frameCount,
    previewUrls: httpPreviews,
  };

  return {
    document: {
      ...document,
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

    let built;
    try {
      built = await buildDocumentFromGeneration({
        topic,
        language,
        slidesCount,
        styleName: styleName ?? null,
        brand: resolvedBrand,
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
        return { success: false, error: messages.errors.emptyCarousel };
      }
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

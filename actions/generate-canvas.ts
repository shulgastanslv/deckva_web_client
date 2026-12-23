"use server";

import type { ActionResult } from "@/lib/action-result";

import { splitGenerationAssets } from "@/lib/studio/generation-assets";
import {
  mergePublicWorkLook,
  resolvePublicWorkLook,
} from "@/lib/studio/public-work-look";
import {
  listAiLooksUpstream,
  listAiMockupsUpstream,
  listAiTemplatesUpstream,
} from "@/lib/ai/catalog";
import { listAiStylesUpstream, type AiStyleInfo } from "@/lib/ai/styles";
import { resolveCatalogStyles } from "@/lib/studio/ai-style-ids";
import { requireUserId } from "@/lib/auth/session";
import {
  finishGenerateCanvasSchema,
  generateFromPromptSchema,
  type FinishGenerateCanvasInput,
  type GenerateFromPromptInput,
} from "@/lib/canvas/generate-from-prompt-schema";
import { sanitizePipelineFields } from "@/lib/studio/generation-pipeline";
import { draftCanvasTitle } from "@/lib/infinity/build-generation-document";
import { emptyInfinityDocument } from "@/lib/infinity/types";
import { buildDocumentFromGeneration } from "@/lib/studio/build-generated-carousel";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { recordGenerationJob } from "@/lib/admin/jobs";
import {
  assertGenerationAllowed,
  generationLimitMessage,
  getGenerationQuota,
} from "@/lib/generation-limit";
import { resolveBrandForUser } from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag, canvasCacheTag, studioEditorPath } from "@/lib/keys";
import { pushUserNotification } from "@/lib/notifications/push";
import { touchStudioCache } from "@/lib/server/revalidate";
import { withMcpGenerationContext } from "@/lib/mcp/generation-context";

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

export async function listAiMockups(): Promise<
  ActionResult<{ mockups: Awaited<ReturnType<typeof listAiMockupsUpstream>> }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const mockups = await listAiMockupsUpstream();
    return { success: true, mockups };
  } catch (error) {
    return {
      success: false,
      error: actionErrorMessage(error, messages.errors.aiUnreachable),
    };
  }
}

export async function listAiStyles(): Promise<
  ActionResult<{ styles: AiStyleInfo[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const [live, looks, templates] = await Promise.all([
      listAiStylesUpstream().catch(() => []),
      listAiLooksUpstream().catch(() => ({ presentations: [], creatives: [] })),
      listAiTemplatesUpstream().catch(() => []),
    ]);
    const extra: AiStyleInfo[] = [
      ...looks.presentations.map((look) => ({
        name: look.id,
        label: look.label,
        description: null,
      })),
      ...looks.creatives.map((look) => ({
        name: look.id,
        label: look.label,
        description: null,
      })),
      ...templates.map((item) => ({
        name: item.id,
        label: item.label,
        description: null,
      })),
    ];
    const styles = resolveCatalogStyles([...live, ...extra]);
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

    const parsed = generateFromPromptSchema.safeParse(
      sanitizePipelineFields(input),
    );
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

    const parsed = finishGenerateCanvasSchema.safeParse(
      sanitizePipelineFields(input),
    );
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
        topic: await withMcpGenerationContext(userId, topic),
        language,
        slidesCount,
        styleName: merged.styleName,
        brand: resolvedBrand,
        brandKitId: parsed.data.brandKitId,
        userId,
        assets: assetUrls,
        references,
        questions,
        format: parsed.data.format,
        files: parsed.data.files,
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
    await pushUserNotification({
      userId,
      kind: "generation",
      title: messages.notify.generationDone.title,
      body: messages.notify.generationDone.body,
      subject: nextTitle,
      href: studioEditorPath(canvasId),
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

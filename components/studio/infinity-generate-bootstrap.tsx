"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { getCanvas } from "@/actions/canvas";
import { finishGenerateCanvas } from "@/actions/generate-canvas";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  preloadDocumentFonts,
  preloadSuggestedCarouselFonts,
} from "@/lib/fonts/preload-document-fonts";
import {
  emptyInfinityDocument,
  isInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { UrlParam } from "@/lib/keys";
import { messages } from "@/lib/messages";
import { parseAgentFormat } from "@/lib/ai/formats";
import {
  clearStudioIntent,
  peekStudioIntent,
} from "@/lib/studio/pending-intent";
import { emitGenerationCompleted } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

function asInfinityDocument(payload: unknown): InfinityDocument {
  if (isInfinityDocument(payload)) return payload;
  return emptyInfinityDocument();
}

/** Runs pending generate intent once the skeleton canvas has loaded. */
export function InfinityGenerateBootstrap() {
  const searchParams = useSearchParams();
  const canvasId =
    searchParams.get(UrlParam.canvas) ?? searchParams.get(UrlParam.project);
  const manager = useInfinityManager();
  const isLoading = useInfinityStore((s) => s.isLoading);
  const storeCanvasId = useInfinityStore((s) => s.canvasId);
  const ranRef = useRef<string | null>(null);

  useEffect(() => {
    if (!canvasId || !manager) return;
    if (isLoading) return;
    if (storeCanvasId !== canvasId) return;

    const intent = peekStudioIntent();
    if (!intent || intent.type !== "generate") return;
    if (intent.canvasId !== canvasId) return;
    if (ranRef.current === canvasId) return;
    ranRef.current = canvasId;

    clearStudioIntent();
    useInfinityStore.getState().setTitle(intent.title);

    // Chat-first: hand topic to the generation panel; canvas stays hidden.
    if (intent.flow !== "direct") {
      useInfinityStore.getState().setCanvasRevealed(false);
      if (intent.brandKitId) {
        useInfinityStore
          .getState()
          .setBrandKit(intent.brandKitId, intent.brand);
      }
      useInfinityStore
        .getState()
        .setPublicWorkSourceId(intent.publicWorkId ?? null);
      useInfinityStore.getState().setStudioChatBootstrap({
        topic: intent.topic,
        title: intent.title,
        slidesCount: intent.slidesCount,
        styleName: intent.styleName,
        language: intent.language,
        brand: intent.brand,
        thinking: intent.thinking !== false,
        skipQuestions: intent.skipQuestions === true,
        mode: intent.mode === "skill-creator" ? "skill-creator" : "generate",
        personalStyleId: intent.personalStyleId ?? null,
        builtinSlash: intent.builtinSlash ?? null,
        publicWorkId: intent.publicWorkId ?? null,
        format: intent.format ?? intent.builtinSlash ?? "auto",
      });
      useInfinityStore.getState().setGenerating(false);
      return;
    }

    useInfinityStore.getState().setCanvasRevealed(true);
    useInfinityStore.getState().setGenerating(true);
    useInfinityStore.getState().setCanvasBusy({
      mode: "carousel",
      format: parseAgentFormat(intent.format ?? intent.builtinSlash),
      appendCount: intent.slidesCount,
    });
    const fontsWarm = preloadSuggestedCarouselFonts();

    void (async () => {
      try {
        const { peekPendingAssetIds } = await import(
          "@/lib/studio/pending-assets"
        );
        const assetIds = peekPendingAssetIds(intent.canvasId);
        if (intent.brandKitId) {
          useInfinityStore
            .getState()
            .setBrandKit(intent.brandKitId, intent.brand);
        }
        const [result] = await Promise.all([
          finishGenerateCanvas({
            canvasId: intent.canvasId,
            topic: intent.topic,
            title: intent.title,
            slidesCount: intent.slidesCount,
            styleName: intent.styleName,
            language: intent.language,
            brand: intent.brand,
            brandKitId: intent.brandKitId ?? null,
            assetIds,
            publicWorkId: intent.publicWorkId ?? null,
            questions: intent.questions ?? [],
            format: parseAgentFormat(intent.format ?? intent.builtinSlash),
          }),
          fontsWarm,
        ]);

        if (!result.success) {
          toast.error(messages.errors.generateCarousel);
          // finishGenerateCanvas clears skeletons in DB — refresh empty board.
          const cleared = await getCanvas(intent.canvasId);
          if (cleared.success) {
            const emptyDoc = asInfinityDocument(cleared.canvasJSON);
            useInfinityStore.getState().setDocument(emptyDoc, false);
            useInfinityStore.getState().markClean();
            await manager.loadDocument(emptyDoc);
          }
          return;
        }

        emitGenerationCompleted();
        useInfinityStore.getState().setTitle(result.title);

        const loaded = await getCanvas(result.id);
        if (!loaded.success) {
          toast.error(messages.errors.loadCanvas);
          return;
        }

        const doc = asInfinityDocument(loaded.canvasJSON);
        useInfinityStore.getState().setDocument(doc, false);
        useInfinityStore.getState().markClean();
        await preloadDocumentFonts(doc);
        await manager.loadDocument(doc);
        const { applyPendingAssetsAsBackgrounds } = await import(
          "@/lib/studio/apply-asset-backgrounds"
        );
        await applyPendingAssetsAsBackgrounds(manager, result.id);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : messages.errors.generateCarousel,
        );
        const cleared = await getCanvas(intent.canvasId);
        if (cleared.success) {
          const emptyDoc = asInfinityDocument(cleared.canvasJSON);
          useInfinityStore.getState().setDocument(emptyDoc, false);
          useInfinityStore.getState().markClean();
          await manager.loadDocument(emptyDoc);
        }
      } finally {
        useInfinityStore.getState().setGenerating(false);
      }
    })();
  }, [canvasId, manager, isLoading, storeCanvasId]);

  return null;
}

"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { finishGenerateCanvas } from "@/actions/generate-canvas";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  preloadDocumentFonts,
  preloadSuggestedCarouselFonts,
} from "@/lib/fonts/preload-document-fonts";
import { messages } from "@/lib/messages";
import {
  clearStudioIntent,
  peekStudioIntent,
} from "@/lib/studio/pending-intent";
import { useInfinityStore } from "@/store/useInfinityStore";

/** Runs pending generate intent once the skeleton canvas has loaded. */
export function InfinityGenerateBootstrap() {
  const searchParams = useSearchParams();
  const canvasId =
    searchParams.get("canvas") ?? searchParams.get("project");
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
    useInfinityStore.getState().setGenerating(true);
    useInfinityStore.getState().setTitle(intent.title);
    // Warm carousel faces while the server is still generating.
    const fontsWarm = preloadSuggestedCarouselFonts();

    void (async () => {
      try {
        const [result] = await Promise.all([
          finishGenerateCanvas({
            canvasId: intent.canvasId,
            topic: intent.topic,
            title: intent.title,
            slidesCount: intent.slidesCount,
            styleName: intent.styleName,
            language: intent.language,
            brand: intent.brand,
          }),
          fontsWarm,
        ]);

        if (!result.success) {
          toast.error(messages.errors.generateCarousel);
          return;
        }

        useInfinityStore.getState().setTitle(result.title);
        // setDocument(…, false) already seeds chat history from canvasJSON.
        useInfinityStore.getState().setDocument(result.canvasJSON, false);
        useInfinityStore.getState().markClean();
        await preloadDocumentFonts(result.canvasJSON);
        await manager.loadDocument(result.canvasJSON);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : messages.errors.generateCarousel,
        );
      } finally {
        useInfinityStore.getState().setGenerating(false);
      }
    })();
  }, [canvasId, manager, isLoading, storeCanvasId]);

  return null;
}

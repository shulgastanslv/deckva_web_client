"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { generateCarousel } from "@/actions/ai";
import { useInfinityManager } from "@/context/infinity-canvas";
import { placeGenerationOnCanvas } from "@/lib/infinity/place-generation";
import { messages } from "@/lib/messages";
import { notify } from "@/lib/notify";
import { peekStudioIntent, clearStudioIntent } from "@/lib/studio/pending-intent";
import { invalidateStudioGenerationStatus } from "@/lib/studio/queries";
import { useInfinityStore } from "@/store/useInfinityStore";
import { useQueryClient } from "@tanstack/react-query";

/** Runs pending studio generate intent once the infinity manager is ready. */
export function InfinityIntentBootstrap() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("project");
  const manager = useInfinityManager();
  const queryClient = useQueryClient();
  const ranRef = useRef<string | null>(null);

  useEffect(() => {
    if (!projectId || !manager) return;
    const intent = peekStudioIntent();
    if (!intent || intent.type !== "generate") return;
    if (intent.projectId !== projectId) return;
    if (ranRef.current === projectId) return;
    ranRef.current = projectId;

    clearStudioIntent();
    useInfinityStore.getState().setGenerating(true);
    useInfinityStore.getState().setProjectMeta({
      projectId,
      title: intent.topic.slice(0, 64),
    });

    void (async () => {
      try {
        const result = await generateCarousel({
          topic: intent.topic,
          projectId,
          slidesCount: intent.slidesCount,
          language: intent.language,
          handle: intent.handle,
          brand: intent.handle,
          aspectRatio: intent.aspectRatio,
        });
        await invalidateStudioGenerationStatus(queryClient);
        window.dispatchEvent(new CustomEvent("studio:generations-changed"));

        if (result.success === false) {
          notify.error(result.error || messages.errors.generateCarousel);
          return;
        }

        const item = await placeGenerationOnCanvas(manager, result.data);
        useInfinityStore.getState().prependGeneration(item);
        if (result.data.title) {
          useInfinityStore.getState().setTitle(result.data.title);
        }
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
  }, [projectId, manager, queryClient]);

  return null;
}

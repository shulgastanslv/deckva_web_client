"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

import { generateCarousel } from "@/actions/ai";
import {
  saveProject,
  saveSlideThumbnail,
  type SaveProjectInput,
} from "@/actions/projects";
import { resolveGenerationError } from "@/lib/ai/generation-error";
import { aiPaletteToProjectPalette } from "@/lib/ai/generate-palette";
import { prepareCanvasSlides } from "@/lib/ai/prepare-slides";
import type { GenerateCarouselBrandKit } from "@/lib/ai/types";
import { takePendingCover } from "@/lib/studio/pending-cover";
import { takePendingMedia } from "@/lib/studio/pending-attachments";
import { takePendingSeamless } from "@/lib/studio/pending-seamless";
import { seamlessSlidesFromDataUrls } from "@/lib/canvas/seamless-split";
import {
  peekStudioIntent,
  takeStudioIntent,
  type StudioGenerateIntent,
} from "@/lib/studio/pending-intent";
import { CANVAS_RATIOS, type RatioKey } from "@/lib/types";
import { isRatioKey } from "@/lib/templates/parse";
import { brandKitFonts, loadBrandKit } from "@/lib/studio/brand-kit";
import { openGenerationErrorOverlay } from "@/lib/studio/generation-error-store";
import { seedGeneratingDeck } from "@/lib/studio/generating-deck";
import { useApplyTemplate } from "@/hooks/use-apply-template";
import { useProject } from "@/hooks/use-project";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";
import { messages } from "@/lib/messages";
import { signalNotificationsChanged } from "@/lib/notifications/client";
import { notify } from "@/lib/notify";
import { reportError } from "@/lib/report-error";
import { playCompletionSound } from "@/lib/ui/completion-sound";
import { countEmptyImageSlots } from "@/lib/canvas/empty-image-slots";
import { autofillCommunityListing } from "@/actions/community";
import { requestFillImagesDialog } from "@/lib/canvas/fill-images-request";

function brandKitPayload(): GenerateCarouselBrandKit | undefined {
  try {
    const kit = loadBrandKit();
    const palette = [
      kit.palette.background,
      kit.palette.text,
      kit.palette.accent,
      kit.palette.card,
    ].filter(Boolean);
    const fonts = brandKitFonts(kit);
    if (palette.length === 0 && fonts.length === 0) return undefined;
    return {
      ...(palette.length > 0 ? { palette } : {}),
      ...(fonts.length > 0 ? { fonts } : {}),
    };
  } catch {
    return undefined;
  }
}

const generationCatalog = {
  generateCarousel: messages.errors.generateCarousel,
  emptyCarousel: messages.errors.emptyCarousel,
  saveCarousel: messages.errors.saveCarousel,
  signIn: messages.errors.signIn,
  aiUnreachable: messages.errors.aiUnreachable,
  aiTimedOut: messages.errors.aiTimedOut,
  aiTryAnotherModel: messages.errors.aiTryAnotherModel,
};

function toastSaveFailure() {
  notify.error({
    title: messages.errors.saveCarousel,
    duration: 10_000,
  });
}

/** Canvas first, then one JPEG at a time. One fat body is what the proxy cuts in half. */
async function persistGeneratedCarousel(
  projectId: string,
  input: SaveProjectInput,
): Promise<boolean> {
  const saved = await saveProject(projectId, {
    ...input,
    slides: input.slides.map((slide) => ({
      canvasJSON: slide.canvasJSON,
      thumbnail: null,
    })),
  });
  if (saved.success === false) return false;

  for (let order = 0; order < input.slides.length; order += 1) {
    const thumbnail = input.slides[order]?.thumbnail;
    if (!thumbnail) continue;
    const shot = await saveSlideThumbnail({ projectId, order, thumbnail });
    if (shot.success === false) {
      console.warn("[studio-intent] thumbnail save failed", shot.error);
    }
  }
  return true;
}

function toastGenerationFailure(
  error: unknown,
  debug?: import("@/lib/ai/upstream-error").UpstreamErrorDetail,
) {
  const resolved = resolveGenerationError(error, generationCatalog);
  // Prefer warn: console.error(string) is promoted to a Next.js Console Error overlay.
  console.warn("[studio-intent] generation failed", {
    error,
    title: resolved.title,
    description: resolved.description,
    debug,
  });
  notify.error({
    title: resolved.title,
    description: resolved.description,
    duration: 10_000,
  });
  if (debug?.stack || (debug?.frames && debug.frames.length > 0)) {
    openGenerationErrorOverlay({
      title: resolved.title,
      description: resolved.description,
      detail: {
        ...debug,
        message: debug.message || resolved.title,
      },
    });
  }
}

/**
 * Editor bootstrap:
 * - generate intent → CORA → apply slides/palette/caption → save
 * - new intent → blank project
 */
export function StudioIntentBootstrap() {
  const searchParams = useSearchParams();
  const slidesController = useSlidesController();
  const manager = useCanvasManager();
  const { newProject, loadProject } = useProject();
  const { applyPayload } = useApplyTemplate();
  const ran = useRef(false);

  useEffect(() => {
    if (!slidesController || !manager || ran.current) return;

    const projectId = searchParams.get("project");
    const pending = peekStudioIntent();
    const seamless =
      projectId ? takePendingSeamless(projectId) : null;

    if (projectId && seamless) {
      ran.current = true;
      takeStudioIntent();
      void (async () => {
        try {
          await slidesController.loadCurrent();
          const ratio: RatioKey = isRatioKey(seamless.aspectRatio)
            ? seamless.aspectRatio
            : "4:5";
          const preset = CANVAS_RATIOS[ratio];
          const size = {
            width:
              typeof seamless.width === "number" && seamless.width > 0
                ? Math.round(seamless.width)
                : preset.width,
            height:
              typeof seamless.height === "number" && seamless.height > 0
                ? Math.round(seamless.height)
                : preset.height,
          };
          const fabricSlides = seamlessSlidesFromDataUrls(
            seamless.slices,
            size,
          );
          await applyPayload({
            title: "Seamless carousel",
            aspectRatio: ratio,
            slides: fabricSlides,
            prepared: true,
          });
          const snap = useCanvasStore.getState();
          snap.setCanvasDimensions(size);
          snap.setProjectTitle("Seamless carousel");
          await slidesController.loadCurrent();
          const saved = await persistGeneratedCarousel(projectId, {
            title: "Seamless carousel",
            aspectRatio: ratio,
            width: size.width,
            height: size.height,
            slides: useCanvasStore.getState().slides.map((slide) => ({
              canvasJSON: slide.canvasJSON,
              thumbnail: slide.thumbnail ?? null,
            })),
            document: {
              palette: snap.palette,
              textStyles: snap.textStyles,
              chrome: snap.chrome,
            },
          });
          if (saved) {
            useCanvasStore.getState().markSaved();
            playCompletionSound();
          } else {
            toastSaveFailure();
          }
        } catch (error) {
          toastGenerationFailure(error);
          try {
            await loadProject(projectId);
          } catch {
            /* ignore */
          }
        } finally {
          useCanvasStore.getState().setGeneratingCarousel(false);
          useCanvasStore.getState().setCanvasSkeleton(false);
        }
      })();
      return;
    }

    if (
      projectId &&
      pending?.type === "generate" &&
      pending.projectId === projectId
    ) {
      ran.current = true;
      const intent = takeStudioIntent() as StudioGenerateIntent;

      seedGeneratingDeck({
        projectId: intent.projectId,
        title: intent.topic.slice(0, 64),
        aspectRatio: intent.aspectRatio,
        slidesCount: intent.slidesCount,
      });

      void (async () => {
        let revealed = false;
        try {
          await slidesController.loadCurrent();

          const media = takePendingMedia(intent.projectId);
          const legacyCover = takePendingCover(intent.projectId);
          const images =
            media.images.length > 0
              ? media.images
              : legacyCover
                ? [legacyCover]
                : [];
          const cover =
            media.cover || legacyCover || intent.cover || images[0] || "";
          const seedText = media.seedText || intent.seedText || "";
          const attachments = [
            ...images.map((dataUrl, index) => ({
              name: index === 0 ? "cover" : `image-${index + 1}`,
              kind: "image" as const,
              dataUrl,
              role: index === 0 ? ("cover" as const) : ("slide" as const),
            })),
            ...(seedText
              ? [
                  {
                    name: "notes",
                    kind: "text" as const,
                    text: seedText,
                  },
                ]
              : []),
          ];

          const generated = await generateCarousel({
            topic: intent.topic,
            aspectRatio: intent.aspectRatio,
            slidesCount: intent.slidesCount,
            language: intent.language,
            handle: intent.handle,
            showHandle: intent.showHandle,
            cover,
            modelId: intent.modelId,
            skillId: intent.skillId,
            seedText: seedText || undefined,
            attachments,
            projectId: intent.projectId,
            brandKit: intent.useBrandKit ? brandKitPayload() : undefined,
          });

          // Action returns { success, error } so production keeps the real reason
          // (throwing from a Server Action collapses to React #441).
          if (generated.success === false) {
            toastGenerationFailure(generated.error, generated.debug);
            await loadProject(intent.projectId);
            return;
          }

          const result = generated.data;
          if (!result.slides.length) {
            toastGenerationFailure(messages.errors.emptyCarousel);
            await loadProject(intent.projectId);
            return;
          }

          // Cover-fit photos + preload Google faces before reveal / thumbs.
          const preparedSlides = await prepareCanvasSlides(result.slides);
          revealed = true;

          playCompletionSound();

          // Drop skeleton chrome; keep project-loading so autosave stays off until save.
          useCanvasStore.setState({
            isGeneratingCarousel: false,
            isLoadingProject: true,
          });

          // Reveal slides one-by-one so the carousel updates as content lands.
          const placeholders = useCanvasStore.getState().slides;
          const total = Math.max(placeholders.length, preparedSlides.length);
          useCanvasStore.getState().setCurrentRatio(result.aspectRatio);

          for (let i = 0; i < preparedSlides.length; i++) {
            const nextSlides = Array.from({ length: total }, (_, index) => {
              const existing = placeholders[index];
              const canvasJSON = preparedSlides[index];
              if (canvasJSON) {
                return {
                  id: index + 1,
                  canvasJSON,
                  thumbnail: null as string | null,
                };
              }
              return (
                existing ?? {
                  id: index + 1,
                  canvasJSON: {
                    version: "6.0.0",
                    objects: [],
                    background: "#ffffff",
                  },
                  thumbnail: null,
                }
              );
            });
            useCanvasStore.getState().setSlides(nextSlides);
            useCanvasStore.getState().setCurrentSlideId(i + 1);
            await slidesController.loadCurrent();
            if (i < preparedSlides.length - 1) {
              await new Promise((r) => setTimeout(r, 120));
            }
          }

          await applyPayload({
            title: result.title,
            aspectRatio: result.aspectRatio,
            slides: preparedSlides,
            prepared: true,
          });

          const next = useCanvasStore.getState();
          next.setProjectTitle(result.title);
          if (result.palette) {
            next.setPalette(aiPaletteToProjectPalette(result.palette));
          }
          if (result.postPack) {
            next.setPostPack(result.postPack);
          }

          // Thumbs stay out of this body. They are stored one slide at a time.
          const snap = useCanvasStore.getState();
          let saved = false;
          try {
            saved = await persistGeneratedCarousel(intent.projectId, {
              title: result.title,
              aspectRatio: result.aspectRatio,
              width: result.width,
              height: result.height,
              slides: snap.slides.map((slide) => ({
                canvasJSON: slide.canvasJSON,
                thumbnail: slide.thumbnail ?? null,
              })),
              document: {
                palette: snap.palette,
                textStyles: snap.textStyles,
                chrome: snap.chrome,
                ...(snap.postPack ? { postPack: snap.postPack } : {}),
              },
            });
          } catch (error) {
            console.warn("[studio-intent] save failed", error);
            saved = false;
          }
          if (!saved) {
            toastSaveFailure();
            if (countEmptyImageSlots(useCanvasStore.getState().slides) > 0) {
              requestFillImagesDialog();
            }
            return;
          }

          useCanvasStore.getState().markSaved();
          void autofillCommunityListing(intent.projectId);
          if (countEmptyImageSlots(useCanvasStore.getState().slides) > 0) {
            requestFillImagesDialog();
          }
          signalNotificationsChanged();
          window.dispatchEvent(new CustomEvent("core:projects-changed"));
          if (result.entitlement) {
            window.dispatchEvent(
              new CustomEvent("studio:generations-changed", {
                detail: { entitlement: result.entitlement },
              }),
            );
          }
        } catch (error) {
          toastGenerationFailure(error);
          if (revealed) return;
          try {
            await loadProject(intent.projectId);
          } catch (loadError) {
            reportError(loadError, messages.errors.loadProject);
          }
        } finally {
          useCanvasStore.getState().setGeneratingCarousel(false);
        }
      })();
      return;
    }

    if (projectId) {
      takeStudioIntent();
      ran.current = true;
      return;
    }

    const wantsNew = searchParams.get("new") === "1";
    const intent = takeStudioIntent();
    ran.current = true;

    const stripQuery = (...keys: string[]) => {
      const url = new URL(window.location.href);
      for (const key of keys) url.searchParams.delete(key);
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    };

    void (async () => {
      try {
        if (wantsNew || intent?.type === "new") {
          await newProject();
          stripQuery("new");
        }
      } catch (error) {
        reportError(error, messages.errors.openEditor);
      }
    })();
  }, [
    slidesController,
    manager,
    newProject,
    loadProject,
    applyPayload,
    searchParams,
  ]);

  return null;
}

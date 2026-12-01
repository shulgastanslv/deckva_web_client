"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FabricImage } from "fabric";

import type { GenerationStatus } from "@/components/image-arrival";

import { useCanvasManager } from "@/context/canvas-manager";
import {
  applyMagicLayers,
  getActiveImageSource,
  replaceImageSource,
} from "@/lib/image/apply-deckva-tools";
import {
  magicLayerImage,
  removeImageBackground,
  upscaleImage,
  type UpscaleScale,
} from "@/actions/image-tools";
import { useCanvasStore } from "@/store/useCanvasStore";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";

export type ImageToolId = "remove-bg" | "upscale" | "magic-layer";

export type ImageDevelop = {
  tool: "remove-bg" | "upscale";
  status: GenerationStatus;
  preview?: string;
  src?: string;
  label?: string;
  error?: string;
};

function isEditableImage(obj: unknown): obj is FabricImage {
  return Boolean(
    obj &&
      typeof obj === "object" &&
      (obj as { type?: string }).type === "image" &&
      typeof (obj as FabricImage).setSrc === "function",
  );
}

export function useImageTools() {
  const manager = useCanvasManager();
  const selectedObject = useCanvasStore((s) => s.selectedObject);
  const [busy, setBusy] = useState<ImageToolId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState<UpscaleScale>(2);
  const [develop, setDevelop] = useState<ImageDevelop | null>(null);
  const [lastTool, setLastTool] = useState<"remove-bg" | "upscale" | null>(null);

  const image = isEditableImage(selectedObject) ? selectedObject : null;
  const canRun = Boolean(manager && image && !busy);
  const developTarget = useRef(image);

  useEffect(() => {
    if (developTarget.current === image) return;
    developTarget.current = image;
    setDevelop(null);
  }, [image]);

  const run = useCallback(
    async (
      id: ImageToolId,
      action: (img: FabricImage, src: string) => Promise<string | void>,
      label?: string,
    ) => {
      if (!manager || !image || busy) return;
      setBusy(id);
      setError(null);
      const src = getActiveImageSource(image);
      const showsDevelop = id === "remove-bg" || id === "upscale";
      if (showsDevelop) {
        setLastTool(id);
        setDevelop({ tool: id, status: "generating", preview: src, label });
      }
      try {
        const result = await action(image, src);
        if (showsDevelop) {
          setDevelop({
            tool: id,
            status: "ready",
            preview: src,
            src: typeof result === "string" ? result : src,
            label,
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : messages.errors.imageTool;
        reportError(err, message);
        setError(message);
        if (showsDevelop) {
          setDevelop({
            tool: id,
            status: "error",
            preview: src,
            label,
            error: message,
          });
        }
      } finally {
        setBusy(null);
      }
    },
    [busy, image, manager],
  );

  const removeBackground = useCallback(() => {
    return run("remove-bg", async (img, src) => {
      const result = await removeImageBackground(src);
      await replaceImageSource(manager!, img, result);
      return result;
    });
  }, [manager, run]);

  const upscale = useCallback(
    (nextScale: UpscaleScale = scale) => {
      return run("upscale", async (img, src) => {
        const { dataUrl } = await upscaleImage({ source: src, scale: nextScale });
        await replaceImageSource(manager!, img, dataUrl, { keepVisualSize: true });
        return dataUrl;
      });
    },
    [manager, run, scale],
  );

  const magicLayer = useCallback(() => {
    return run("magic-layer", async (img, src) => {
      const result = await magicLayerImage(src);
      await applyMagicLayers(manager!, img, result);
    });
  }, [manager, run]);

  const retry = useCallback(() => {
    if (lastTool === "remove-bg") return removeBackground();
    if (lastTool === "upscale") return upscale();
  }, [lastTool, removeBackground, upscale]);

  return {
    manager,
    image,
    canRun,
    busy,
    error,
    scale,
    setScale,
    develop,
    retry,
    removeBackground,
    upscale,
    magicLayer,
    clearError: () => setError(null),
  };
}

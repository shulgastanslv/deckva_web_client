"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  magicLayerAction,
  removeBackgroundAction,
  upscaleImageAction,
} from "@/actions/image-tools";
import { ImageCropPanel } from "@/components/infinity/image-crop-panel";
import { CircleDashedIcon as CircleDashed } from "@/components/icons/circle-dashed";
import { CloudFogIcon as CloudFog } from "@/components/icons/cloud-fog";
import { CropIcon as Crop } from "@/components/icons/crop";
import { DownloadIcon as Download } from "@/components/icons/download";
import { ImageUpscaleIcon as ImageUpscale } from "@/components/icons/image-upscale";
import { Layers2Icon as Layers2 } from "@/components/icons/layers-2";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MoreIcon as More } from "@/components/icons/more";
import { ReplaceIcon as Replace } from "@/components/icons/replace";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { SquareUserIcon as SquareUser } from "@/components/icons/square-user";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PillSlider } from "@/components/ui/pill-slider";
import { requestReplacePhoto } from "@/lib/studio/replace-photo";
import type { MockupSpec } from "@/lib/infinity/insert-spec";
import { mockupById } from "@/lib/infinity/mockup-catalog";
import { composeMockup } from "@/lib/infinity/render-insert";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  DEFAULT_IMAGE_FX,
  type ImageFxState,
} from "@/lib/infinity/image-fx";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";
import {
  browserLocalStorage,
  readStorageFlag,
  writeStorageFlag,
} from "@/lib/storage/read";

import {
  chip,
  chipIcon,
  chipIconActive,
  divider,
  IMAGE_FX_PRESETS,
  menuIconClass,
  menuPanel,
  MORE_CROP_BADGE_KEY,
  shell,
} from "./chrome";
import { FloatingAboveSelection } from "./floating-above-selection";
import { OpacityControl } from "./opacity-control";
import { SizeFields } from "./size-fields";

async function applyMockupScreenshot(
  manager: NonNullable<ReturnType<typeof useInfinityManager>>,
  screenshot: string | undefined,
) {
  const edit = manager.readInsertEdit();
  if (edit?.kind !== "mockup") return;
  const spec = edit.spec as MockupSpec;
  const mockup = mockupById(spec.mockupId);
  if (!mockup) return;
  const next: MockupSpec = { mockupId: spec.mockupId, screenshot };
  const frameId = (
    manager.canvas.getActiveObject() as { infinityFrameId?: string } | undefined
  )?.infinityFrameId;
  const dataUrl = await composeMockup(mockup.src, screenshot);
  await manager.replaceInsertImage(dataUrl, "mockup", next);
  if (!frameId) return;
  for (const obj of [...manager.canvas.getObjects()]) {
    const meta = obj as { id?: string; infinityFrameId?: string };
    if (meta.id === "screenshot" && meta.infinityFrameId === frameId) {
      manager.canvas.remove(obj);
    }
  }
  manager.canvas.requestRenderAll();
}

export function ImageBar({
  removeBackground = removeBackgroundAction,
  upscale = upscaleImageAction,
}: {
  removeBackground?: typeof removeBackgroundAction;
  upscale?: typeof upscaleImageAction;
}) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [width, setWidth] = useState(100);
  const [height, setHeight] = useState(100);
  const [locked, setLocked] = useState(true);
  const [ratio, setRatio] = useState(1);
  const [fx, setFx] = useState<ImageFxState>(DEFAULT_IMAGE_FX);
  const [busy, setBusy] = useState<
    null | "removeBg" | "enhance" | "magicLayer"
  >(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [moreBadge, setMoreBadge] = useState(false);
  const singleImage = (manager?.getActiveObjects().length ?? 0) === 1;
  const [isMockup, setIsMockup] = useState(false);
  const [mockupHasShot, setMockupHasShot] = useState(false);
  const screenshotRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMoreBadge(
      !readStorageFlag(browserLocalStorage(), MORE_CROP_BADGE_KEY, false),
    );
  }, []);

  useEffect(() => {
    if (selectionKind !== "image") return;
    const obj = manager?.getActiveObjects()[0];
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1);
    setHeight(h || 1);
    setRatio((w || 1) / Math.max(1, h || 1));
    setFx(manager?.getActiveImageFx() ?? DEFAULT_IMAGE_FX);
    const edit = manager?.readInsertEdit();
    const mockup = edit?.kind === "mockup" ? (edit.spec as MockupSpec) : null;
    setIsMockup(Boolean(mockup?.mockupId));
    setMockupHasShot(Boolean(mockup?.screenshot));
  }, [manager, selectionKind]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    manager?.updateActiveObjectSize(w, h);
  };

  const runTool = async (kind: "removeBg" | "enhance" | "magicLayer") => {
    if (!manager || busy) return;
    const dataUrl = manager.captureActiveImageDataUrl();
    if (!dataUrl) {
      toast.error(t("toolFailed"));
      return;
    }

    setBusy(kind);
    const loadingId = toast.loading(
      kind === "removeBg"
        ? t("removingBg")
        : kind === "enhance"
          ? t("enhancing")
          : t("splittingLayers"),
    );
    try {
      if (kind === "removeBg") {
        const result = await removeBackground({ dataUrl });
        if (!result.success) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        const ok = await manager.replaceActiveImageFromUrl(result.dataUrl);
        if (!ok) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        toast.success(t("removeBg"), { id: loadingId });
        return;
      }

      if (kind === "enhance") {
        const result = await upscale({ dataUrl, scale: 2 });
        if (!result.success) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        const ok = await manager.replaceActiveImageFromUrl(result.dataUrl);
        if (!ok) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        toast.success(t("enhance"), { id: loadingId });
        return;
      }

      const result = await magicLayerAction({ dataUrl });
      if (!result.success) {
        toast.error(t("toolFailed"), { id: loadingId });
        return;
      }
      const ok = await manager.replaceActiveImageWithLayers({
        sourceWidth: result.width,
        sourceHeight: result.height,
        layers: result.layers,
      });
      if (!ok) {
        toast.error(t("toolFailed"), { id: loadingId });
        return;
      }
      toast.success(t("magicLayer"), { id: loadingId });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("toolFailed"),
        { id: loadingId },
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <SizeFields
          width={width}
          height={height}
          locked={locked}
          onWidth={(next) => {
            if (locked) commitSize(next, next / ratio);
            else commitSize(next, height);
          }}
          onHeight={(next) => {
            if (locked) commitSize(next * ratio, next);
            else commitSize(width, next);
          }}
          onToggleLock={() => {
            setLocked((v) => !v);
            setRatio(width / Math.max(1, height));
          }}
        />
        <span className={divider} aria-hidden />
        <OpacityControl />
        <span className={divider} aria-hidden />
        {singleImage ? (
          <>
        <button
          type="button"
          className={chip}
          aria-label={t("enhance")}
          disabled={busy !== null}
          onClick={() => void runTool("enhance")}
        >
          {busy === "enhance" ? (
            <Loader2 className={cn(menuIconClass, "animate-spin")} />
          ) : (
            <ImageUpscale className={menuIconClass} />
          )}
          {t("enhance")}
        </button>
        <button
          type="button"
          className={chip}
          aria-label={t("removeBg")}
          disabled={busy !== null}
          onClick={() => void runTool("removeBg")}
        >
          {busy === "removeBg" ? (
            <Loader2 className={cn(menuIconClass, "animate-spin")} />
          ) : (
            <SquareUser className={menuIconClass} />
          )}
          {t("removeBg")}
        </button>
        <button
          type="button"
          className={chip}
          aria-label={t("magicLayer")}
          disabled={busy !== null}
          onClick={() => void runTool("magicLayer")}
        >
          {busy === "magicLayer" ? (
            <Loader2 className={cn(menuIconClass, "animate-spin")} />
          ) : (
            <Layers2 className={menuIconClass} />
          )}
          {t("magicLayer")}
        </button>
        <span className={divider} aria-hidden />
        {isMockup ? (
          <>
            <input
              ref={screenshotRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file || !manager) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result !== "string") return;
                  void applyMockupScreenshot(manager, reader.result).then(() => {
                    setMockupHasShot(true);
                  });
                };
                reader.readAsDataURL(file);
              }}
            />
            <button
              type="button"
              className={chip}
              aria-label={t("mockupScreenshot")}
              disabled={busy !== null}
              onClick={() => screenshotRef.current?.click()}
            >
              {t("mockupScreenshot")}
            </button>
            {mockupHasShot ? (
              <button
                type="button"
                className={chip}
                aria-label={t("mockupScreenshotClear")}
                disabled={busy !== null}
                onClick={() => {
                  if (!manager) return;
                  void applyMockupScreenshot(manager, undefined).then(() => {
                    setMockupHasShot(false);
                  });
                }}
              >
                {t("mockupScreenshotClear")}
              </button>
            ) : null}
          </>
        ) : null}
        <button
          type="button"
          className={chipIcon}
          aria-label={t("replacePhoto")}
          disabled={busy !== null}
          onClick={() => {
            const photoId =
              manager?.ensureObjectId(manager.getActiveObjects()[0] ?? null) ?? "";
            requestReplacePhoto(photoId);
          }}
        >
          <Replace className={menuIconClass} />
        </button>
          </>
        ) : (
          <span className={divider} aria-hidden />
        )}
        <button
          type="button"
          className={chipIcon}
          aria-label={t("export")}
          disabled={busy !== null}
          onClick={() => manager?.exportActiveObject("image.png")}
        >
          <Download className={menuIconClass} />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                chipIcon,
                "relative",
                (fx.preset !== "none" ||
                  fx.blur > 0 ||
                  fx.vignette > 0 ||
                  fx.brightness !== 0 ||
                  fx.contrast !== 0 ||
                  fx.saturation !== 0) &&
                  chipIconActive,
              )}
              aria-label={t("options")}
              disabled={busy !== null}
            >
              <More className={menuIconClass} />
              {moreBadge ? (
                <span
                  aria-hidden
                  className="absolute top-1 right-1 size-1.5 rounded-full bg-red-500"
                />
              ) : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={menuPanel}>
            <DropdownMenuItem
              className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              disabled={busy !== null || !singleImage}
              onSelect={() => {
                const dataUrl = manager?.captureActiveImageDataUrl() ?? null;
                if (!dataUrl) {
                  toast.error(t("toolFailed"));
                  return;
                }
                setCropSource(dataUrl);
                setCropOpen(true);
                setMoreBadge(false);
                writeStorageFlag(
                  browserLocalStorage(),
                  MORE_CROP_BADGE_KEY,
                  true,
                );
              }}
            >
              <Crop className={menuIconClass} />
              {t("crop")}
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
                <Sparkles className={menuIconClass} />
                {t("effects")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-72 space-y-3 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
              >
                <div className="flex flex-wrap gap-1">
                  {IMAGE_FX_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={cn(
                        "rounded-md px-2.5 py-1.5 text-[12px] font-normal transition-colors",
                        fx.preset === preset
                          ? "bg-muted/60 text-foreground"
                          : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      )}
                      onClick={() => {
                        setFx((prev) => ({ ...prev, preset }));
                        void manager?.setActiveImageFx({ preset });
                      }}
                    >
                      {t(`fxPreset.${preset}`)}
                    </button>
                  ))}
                </div>
                <PillSlider
                  label={t("brightness")}
                  value={fx.brightness}
                  min={-100}
                  max={100}
                  onValueChange={(brightness) =>
                    setFx((prev) => ({ ...prev, brightness }))
                  }
                  onValueCommit={(brightness) =>
                    void manager?.setActiveImageFx({ brightness })
                  }
                />
                <PillSlider
                  label={t("contrast")}
                  value={fx.contrast}
                  min={-100}
                  max={100}
                  onValueChange={(contrast) =>
                    setFx((prev) => ({ ...prev, contrast }))
                  }
                  onValueCommit={(contrast) =>
                    void manager?.setActiveImageFx({ contrast })
                  }
                />
                <PillSlider
                  label={t("saturation")}
                  value={fx.saturation}
                  min={-100}
                  max={100}
                  onValueChange={(saturation) =>
                    setFx((prev) => ({ ...prev, saturation }))
                  }
                  onValueCommit={(saturation) =>
                    void manager?.setActiveImageFx({ saturation })
                  }
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
                <CloudFog className={menuIconClass} />
                {t("blur")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
              >
                <PillSlider
                  label={t("blur")}
                  value={fx.blur}
                  min={0}
                  max={100}
                  suffix="%"
                  onValueChange={(blur) =>
                    setFx((prev) => ({ ...prev, blur }))
                  }
                  onValueCommit={(blur) =>
                    void manager?.setActiveImageFx({ blur })
                  }
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
                <CircleDashed className={menuIconClass} />
                {t("vignette")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
              >
                <PillSlider
                  label={t("vignette")}
                  value={fx.vignette}
                  min={0}
                  max={100}
                  suffix="%"
                  onValueChange={(vignette) =>
                    setFx((prev) => ({ ...prev, vignette }))
                  }
                  onValueCommit={(vignette) =>
                    void manager?.setActiveImageFx({ vignette })
                  }
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
        <ImageCropPanel
          open={cropOpen}
          onOpenChange={setCropOpen}
          sourceUrl={cropSource}
          initialWidth={width}
          initialHeight={height}
          onApply={async ({ dataUrl, width: nextW, height: nextH }) => {
            if (!manager) return;
            const ok = await manager.replaceActiveImageFromUrl(dataUrl, {
              fit: "stretch",
            });
            if (!ok) {
              toast.error(t("toolFailed"));
              return;
            }
            commitSize(nextW, nextH);
          }}
        />
      </div>
    </FloatingAboveSelection>
  );
}

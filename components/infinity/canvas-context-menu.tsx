"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

import { getOwnCarouselPublishState } from "@/actions/public-feed";

import { CanvasImagesMenuItems } from "@/components/infinity/canvas-images-menu";
import { useInfinityManager } from "@/context/infinity-canvas";
import { emitPublicFeed } from "@/store/events";
import type { InfinityContextMenuPayload } from "@/lib/infinity/manager";
import { placeImageFilesOnCanvas } from "@/lib/infinity/place-image-files";
import { snapshotSelectedObject } from "@/lib/infinity/selected-object";
import {
  beginCarouselPublish,
  beginSelectionPublish,
  publishCarouselFrames,
  readObjectsPublicState,
  readSelectionCarouselPublic,
  readSelectionPublicState,
  toggleSelectionPublic,
} from "@/lib/studio/publish-selection";
import { requestReplacePhoto } from "@/lib/studio/replace-photo";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const menuPanel =
  "min-w-56 rounded-2xl border-0 bg-popover p-1.5 text-popover-foreground shadow-sm dark:border dark:border-border/50";

const itemClass =
  "cursor-pointer rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50";

function isMac() {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}

export function InfinityCanvasContextMenu() {
  const manager = useInfinityManager();
  const t = useTranslations("infinity.contextMenu");
  const tGenerate = useTranslations("infinity.generate");
  const tz = useTranslations("infinity.zoom");
  const tt = useTranslations("infinity.toolbar");
  const [open, setOpen] = useState(false);
  const [payload, setPayload] = useState<InfinityContextMenuPayload | null>(
    null,
  );
  const [selectionPublic, setSelectionPublic] = useState(false);
  const [carouselPublic, setCarouselPublic] = useState(false);
  const canvasId = useInfinityStore((s) => s.canvasId);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  const mod = isMac() ? "⌘" : "Ctrl";

  useEffect(() => {
    if (!manager) return;
    const unsubscribe = manager.onContextMenu((next) => {
      setPayload(next);
      setOpen(true);
      const snap = snapshotSelectedObject(manager);
      const objectIds =
        snap?.kind === "multi"
          ? manager
              .getActiveObjects()
              .map((object) => manager.ensureObjectId(object))
              .filter((id): id is string => Boolean(id))
          : snap?.id
            ? [snap.id]
            : [];
      const read =
        snap?.kind === "multi"
          ? readObjectsPublicState(canvasId, objectIds)
          : readSelectionPublicState(canvasId, snap?.id ?? null);
      void read.then(setSelectionPublic);
      void readSelectionCarouselPublic(manager, canvasId).then(setCarouselPublic);
    });
    return () => {
      unsubscribe();
    };
  }, [manager, canvasId]);

  const close = () => {
    setOpen(false);
    setPayload(null);
  };

  const placePoint = () => {
    const v = manager!.getViewport();
    return {
      left: (-v.panX + 80) / v.zoom,
      top: (-v.panY + 80) / v.zoom,
    };
  };

  const readDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("read failed"));
      };
      reader.onerror = () => reject(reader.error ?? new Error("read failed"));
      reader.readAsDataURL(file);
    });

  const onUpload = async (files: FileList | null) => {
    if (!manager || !files?.length) return;
    await placeImageFilesOnCanvas(manager, files, placePoint());
  };

  const onUploadVideo = async (files: FileList | null) => {
    if (!manager || !files?.length) return;
    const file = files[0];
    if (!file || !file.type.startsWith("video/")) return;
    const objectUrl = URL.createObjectURL(file);
    const { left, top } = placePoint();
    try {
      await manager.addVideoFromUrl(objectUrl, left, top);
    } catch (error) {
      toast.error(
        error instanceof Error && error.message === "video-too-long"
          ? tt("videoTooLong")
          : tt("videoUploadFailed"),
      );
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const onUploadAudio = async (files: FileList | null) => {
    if (!manager || !files?.length) return;
    const file = files[0];
    if (!file || !file.type.startsWith("audio/")) return;
    const dataUrl = await readDataUrl(file);
    const { left, top } = placePoint();
    await manager.addAudioFromUrl(dataUrl, left, top, file.name);
  };

  if (!payload) return null;

  const objectMode = payload.target === "object";
  const locked = manager?.isActiveObjectLocked() ?? false;
  const visible = manager?.isSelectionVisible() ?? true;

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void onUpload(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={videoRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          void onUploadVideo(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={audioRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          void onUploadAudio(e.target.files);
          e.target.value = "";
        }}
      />
      <DropdownMenu
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
          else setOpen(true);
        }}
      >
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            className="pointer-events-none fixed size-0 overflow-hidden opacity-0"
            style={{ left: payload.clientX, top: payload.clientY }}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          side="bottom"
          sideOffset={4}
          className={cn(menuPanel, "w-64")}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {objectMode ? (
            <>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => void manager?.copySelection()}
              >
                {t("copy")}
                <DropdownMenuShortcut>{mod}+C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => void manager?.cutSelection()}
              >
                {t("cut")}
                <DropdownMenuShortcut>{mod}+X</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                disabled={!manager?.hasClipboard()}
                onSelect={() => void manager?.pasteClipboard()}
              >
                {t("paste")}
                <DropdownMenuShortcut>{mod}+V</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => void manager?.duplicateSelection()}
              >
                {t("duplicate")}
                <DropdownMenuShortcut>{mod}+D</DropdownMenuShortcut>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.bringSelectionForward()}
              >
                {t("moveUp")}
                <DropdownMenuShortcut>{mod}+]</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.sendSelectionBackward()}
              >
                {t("moveDown")}
                <DropdownMenuShortcut>{mod}+[</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.bringSelectionToFront()}
              >
                {t("bringToFront")}
                <DropdownMenuShortcut>]</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.sendSelectionToBack()}
              >
                {t("sendToBack")}
                <DropdownMenuShortcut>[</DropdownMenuShortcut>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.toggleSelectionVisibility()}
              >
                {visible ? t("hide") : t("show")}
                <DropdownMenuShortcut>{mod}+Shift+H</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.toggleActiveObjectLock()}
              >
                {locked ? t("unlock") : t("lock")}
                <DropdownMenuShortcut>{mod}+Shift+L</DropdownMenuShortcut>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuSub>
                <DropdownMenuSubTrigger className={itemClass}>
                  {tt("export")}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent
                  sideOffset={8}
                  className={cn(menuPanel, "min-w-40")}
                >
                  <DropdownMenuItem
                    className={itemClass}
                    onSelect={() => useInfinityStore.getState().setExportOpen(true)}
                  >
                    PNG
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              {manager?.getSelectionKind() === "image" ||
              (manager?.getSelectionKind() === "frame" &&
                typeof (
                  manager.getActiveObject() as {
                    infinityFrameBgSrc?: string;
                  } | null
                )?.infinityFrameBgSrc === "string") ? (
                <DropdownMenuItem
                  className={itemClass}
                  onSelect={() => {
                    const photoId =
                      manager?.ensureObjectId(manager.getActiveObject()) ?? "";
                    requestReplacePhoto(photoId);
                  }}
                >
                  {t("replacePhoto")}
                </DropdownMenuItem>
              ) : null}

              <DropdownMenuSub>
                <DropdownMenuSubTrigger className={itemClass}>
                  {t("savePublic")}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent
                  sideOffset={8}
                  className={cn(menuPanel, "min-w-44")}
                >
                  <DropdownMenuItem
                    className={itemClass}
                    onSelect={() => {
                      if (!manager) return;
                      const snap = snapshotSelectedObject(manager);
                      if (!snap) return;
                      if (!selectionPublic) {
                        void beginSelectionPublish({
                          manager,
                          canvasId,
                          selected: snap,
                          title: snap.name ?? snap.text ?? snap.kind,
                        }).then((result) => {
                          if (result.success === false) {
                            if (result.error === "cancelled") return;
                            toast.error(
                              result.error === "selection"
                                ? tGenerate("markItemsFirst")
                                : result.error === "video-too-long"
                                  ? tGenerate("videoTooLong")
                                  : t("publicFailed"),
                            );
                            return;
                          }
                        });
                        return;
                      }
                      void toggleSelectionPublic({
                        manager,
                        canvasId,
                        selected: snap,
                        title: snap.name ?? snap.text ?? snap.kind,
                        makePublic: false,
                      }).then((result) => {
                        if (!result.success) {
                          toast.error(t("publicFailed"));
                          return;
                        }
                        emitPublicFeed();
                        toast.message(t("madePrivate"));
                      });
                    }}
                  >
                    {selectionPublic
                      ? t("makePrivate")
                      : manager?.getSelectionKind() === "video"
                        ? t("publicAsVideo")
                        : manager?.getSelectionKind() === "image"
                          ? t("publicAsImage")
                          : manager?.getSelectionKind() === "frame"
                            ? t("publicAsSlide")
                            : t("publicAsElement")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={itemClass}
                    onSelect={() => {
                      if (!manager) return;
                      void beginCarouselPublish({
                        manager,
                        canvasId,
                        title: useInfinityStore.getState().canvasTitle,
                      }).then((result) => {
                        if (result.success === false) {
                          if (result.error === "busy" || result.error === "cancelled") return;
                          toast.error(
                            result.error === "selection"
                              ? tGenerate("markItemsFirst")
                              : t("publicFailed"),
                          );
                          return;
                        }
                      });
                    }}
                  >
                    {carouselPublic
                      ? t("updateCarousel")
                      : t("publicAsCarousel")}
                  </DropdownMenuItem>
                  {carouselPublic ? (
                    <DropdownMenuItem
                      className={itemClass}
                      onSelect={() => {
                        if (!manager) return;
                        void publishCarouselFrames({
                          manager,
                          canvasId,
                          title: useInfinityStore.getState().canvasTitle,
                          makePublic: false,
                        }).then(async (result) => {
                          if (!result.success) {
                            toast.error(t("publicFailed"));
                            return;
                          }
                          const published = canvasId
                            ? await getOwnCarouselPublishState({ canvasId })
                            : null;
                          useInfinityStore
                            .getState()
                            .setPublic(
                              Boolean(published?.success && published.work),
                            );
                          emitPublicFeed();
                          toast.message(t("carouselPrivate"));
                        });
                      }}
                    >
                      {t("makeCarouselPrivate")}
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={itemClass}
                variant="destructive"
                onSelect={() => manager?.deleteSelection()}
              >
                {t("delete")}
                <DropdownMenuShortcut>Delete</DropdownMenuShortcut>
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => fileRef.current?.click()}
              >
                {t("uploadImage")}
              </DropdownMenuItem>
              <CanvasImagesMenuItems placePoint={placePoint} />
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => videoRef.current?.click()}
              >
                {t("uploadVideo")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => audioRef.current?.click()}
              >
                {t("uploadAudio")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={itemClass}
                disabled={!manager?.hasClipboard()}
                onSelect={() => void manager?.pasteClipboard()}
              >
                {t("paste")}
                <DropdownMenuShortcut>{mod}+V</DropdownMenuShortcut>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={itemClass}
                onSelect={() => useInfinityStore.getState().setExportOpen(true)}
              >
                {tt("export")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.zoomBy(1.1)}
              >
                {tz("zoomIn")}
                <DropdownMenuShortcut>{mod}++</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.zoomBy(0.9)}
              >
                {tz("zoomOut")}
                <DropdownMenuShortcut>{mod}+−</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.zoomToFit()}
              >
                {tz("zoomFit")}
                <DropdownMenuShortcut>Shift+1</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => manager?.setZoom(1)}
              >
                {t("zoom100")}
                <DropdownMenuShortcut>{mod}+0</DropdownMenuShortcut>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

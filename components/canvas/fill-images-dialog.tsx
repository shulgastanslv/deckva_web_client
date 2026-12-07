"use client";

import { useEffect, useId, useState } from "react";
import { useTranslations } from "next-intl";

import { ImagePlusIcon as ImagePlus } from "@/components/icons/image-plus";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSlidesController } from "@/context/canvas-manager";
import {
  countEmptyImageSlots,
  placeUploadedPhotos,
} from "@/lib/canvas/empty-image-slots";
import { FILL_IMAGES_EVENT } from "@/lib/canvas/fill-images-request";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import { compressImageFile, fileIsImage } from "@/lib/image/file-to-data-url";
import { notify } from "@/lib/notify";
import { useCanvasStore } from "@/store/useCanvasStore";

const MAX_PHOTOS = 12;

type Picked = { id: string; name: string; src: string };

export function FillImagesDialog() {
  const t = useTranslations("editor.fillImages");
  const slidesController = useSlidesController();
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [photos, setPhotos] = useState<Picked[]>([]);
  const [busy, setBusy] = useState(false);
  const slides = useCanvasStore((s) => s.slides);
  const emptyCount = countEmptyImageSlots(slides);

  useEffect(() => {
    const onOpen = () => {
      setPhotos([]);
      setOpen(true);
    };
    window.addEventListener(FILL_IMAGES_EVENT, onOpen);
    return () => window.removeEventListener(FILL_IMAGES_EVENT, onOpen);
  }, []);

  const addFiles = async (files: File[]) => {
    const images = files.filter(fileIsImage).slice(0, MAX_PHOTOS - photos.length);
    if (images.length === 0) return;
    const picked = await Promise.all(
      images.map(async (file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
        src: await compressImageFile(file),
      })),
    );
    setPhotos((current) => [...current, ...picked].slice(0, MAX_PHOTOS));
  };

  const place = async () => {
    if (!slidesController || photos.length === 0 || busy) return;
    setBusy(true);
    try {
      slidesController.saveCurrent({ thumbnail: false });
      const state = useCanvasStore.getState();
      const currentIndex = Math.max(
        0,
        state.slides.findIndex((slide) => slide.id === state.currentSlideId),
      );
      const next = await placeUploadedPhotos(
        state.slides,
        photos.map((photo) => photo.src),
        currentIndex,
      );
      if (!next) {
        notify.error({ title: t("none") });
        setOpen(false);
        return;
      }
      const withThumbs = next.map((slide) => ({ ...slide, thumbnail: null }));
      useCanvasStore.getState().setSlides(withThumbs);
      await slidesController.loadCurrent();
      useCanvasStore.getState().setDirty(true);
      scheduleSlideThumbnailHydration(withThumbs.map((slide) => slide.id));
      setOpen(false);
      setPhotos([]);
    } catch (error) {
      notify.error({
        title: t("failed"),
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        setOpen(next);
        if (!next) setPhotos([]);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {emptyCount > 0 ? t("body", { count: emptyCount }) : t("bodyEmpty")} {t("hint")}
          </DialogDescription>
        </DialogHeader>

        <input
          id={inputId}
          type="file"
          accept="image/*"
          multiple
          className="fixed top-0 left-0 h-px w-px opacity-0"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            void addFiles(files);
          }}
        />

        {photos.length === 0 ? (
          <label
            htmlFor={inputId}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-md bg-muted/40 px-4 py-8 text-center text-[13px] text-muted-foreground hover:bg-muted/60"
          >
            <ImagePlus className="size-5 stroke-[1.5]" />
            {t("pick")}
          </label>
        ) : (
          <div className="flex flex-col gap-3">
            <ul className="grid grid-cols-4 gap-2">
              {photos.map((photo) => (
                <li key={photo.id} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.name}
                    className="aspect-square w-full rounded-md object-cover"
                  />
                  <button
                    type="button"
                    aria-label={t("remove")}
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-md bg-background/90 text-foreground"
                    onClick={() =>
                      setPhotos((current) => current.filter((item) => item.id !== photo.id))
                    }
                  >
                    <X className="size-3.5 stroke-[1.5]" />
                  </button>
                </li>
              ))}
            </ul>
            {photos.length < MAX_PHOTOS ? (
              <label
                htmlFor={inputId}
                className="cursor-pointer text-[13px] text-muted-foreground hover:text-foreground"
              >
                {t("addMore")}
              </label>
            ) : null}
            <p className="text-[13px] text-muted-foreground">
              {t("selected", { count: photos.length })}
            </p>
          </div>
        )}

        <DialogFooter>
          <Button variant="secondary" disabled={busy} onClick={() => setOpen(false)}>
            {t("skip")}
          </Button>
          <Button disabled={busy || photos.length === 0} onClick={() => void place()}>
            {busy ? t("placing") : t("place")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

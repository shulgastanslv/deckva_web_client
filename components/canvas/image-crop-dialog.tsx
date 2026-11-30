"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { cropImage, ImageCrop, type CropArea, type CropAspect } from "@/components/image-crop";
import { Button } from "@/components/ui/button";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ASPECTS: CropAspect[] = [
  { label: "Original", value: null },
  { label: "1:1", value: 1 },
  { label: "4:5", value: 4 / 5 },
  { label: "9:16", value: 9 / 16 },
  { label: "16:9", value: 16 / 9 },
];

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function ImageCropDialog({
  open,
  src,
  onOpenChange,
  onApply,
}: {
  open: boolean;
  src: string | null;
  onOpenChange: (open: boolean) => void;
  onApply: (dataUrl: string) => Promise<void>;
}) {
  const t = useTranslations("editor.inspector");
  const tc = useTranslations("common");
  const areaRef = useRef<CropArea | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    onOpenChange(false);
  };

  const apply = async () => {
    if (!src || !areaRef.current || busy) return;
    setBusy(true);
    try {
      const blob = await cropImage(src, areaRef.current, {
        type: "image/png",
        maxSize: 2048,
      });
      await onApply(await blobToDataUrl(blob));
      onOpenChange(false);
    } catch (err) {
      reportError(err, messages.errors.imageTool);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent className="gap-3 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("crop")}</DialogTitle>
        </DialogHeader>
        {src ? (
          <ImageCrop
            key={src}
            src={src}
            alt={t("image")}
            aspects={ASPECTS}
            onChange={(area) => {
              areaRef.current = area;
            }}
          />
        ) : null}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            className="flex-1 font-normal"
            disabled={busy}
            onClick={close}
          >
            {tc("cancel")}
          </Button>
          <Button
            type="button"
            className="flex-1 font-normal"
            disabled={!src || busy}
            onClick={() => void apply()}
          >
            {t("done")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

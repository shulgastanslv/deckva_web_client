"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useInfinityManager } from "@/context/infinity-canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { readImageFileAsDataUrl } from "@/lib/studio/replace-photo";
import { useAppSelector } from "@/store/app-hooks";

/** Hidden file picker used by Replace photo on images and slide backgrounds. */
export function InfinityReplacePhotoHost() {
  const manager = useInfinityManager();
  const t = useTranslations("infinity.toolbar");
  const inputRef = useRef<HTMLInputElement>(null);
  const replacePhotoEpoch = useAppSelector((s) => s.events.replacePhoto);

  useEffect(() => {
    if (replacePhotoEpoch === 0) return;
    inputRef.current?.click();
  }, [replacePhotoEpoch]);

  const onFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !manager) return;
    if (!file.type.startsWith("image/")) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      const active = manager.getActiveObject();
      if (!active) {
        toast.error(t("replacePhotoFailed"));
        return;
      }
      if (active.type === "image" || active.type === "Image") {
        const ok = await manager.replaceActiveImageFromUrl(dataUrl);
        if (!ok) toast.error(t("replacePhotoFailed"));
        return;
      }
      if (isInfinityFrame(active)) {
        const ok = await manager.setActiveFrameBackgroundImage(dataUrl);
        if (!ok) toast.error(t("replacePhotoFailed"));
        return;
      }
      toast.error(t("replacePhotoFailed"));
    } catch {
      toast.error(t("replacePhotoFailed"));
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(event) => void onFile(event.target.files)}
    />
  );
}

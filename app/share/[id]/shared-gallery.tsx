"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { ShareNodesIcon } from "@/components/icons/share-nodes";
import { Button } from "@/components/ui/button";
import { sharedPreviewPath, sharedWorkPath } from "@/lib/keys";

export function SharedGallery({ id, count, title }: { id: string; count: number; title: string }) {
  const t = useTranslations("studio.workViewer");
  const errors = useTranslations("errors");
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = useCallback((delta: number) => {
    setFailed(false);
    setIndex((current) => (current + delta + count) % count);
  }, [count]);

  useEffect(() => {
    if (count < 2) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, move]);

  const share = async () => {
    const url = new URL(sharedWorkPath(id), window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("shareCopied"));
    } catch {
      toast.error(errors("copyLink"));
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        className="relative flex h-[calc(100dvh-9.25rem)] min-h-[18rem] w-full touch-pan-y touch-pinch-zoom items-center justify-center"
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          const initial = start.current;
          start.current = null;
          if (!initial || count < 2) return;
          const dx = changedTouches[0].clientX - initial.x;
          const dy = changedTouches[0].clientY - initial.y;
          if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
        }}
      >
        {failed ? (
          <p role="alert" className="text-sm text-muted-foreground">{errors("generic")}</p>
        ) : (
          <Image
            key={index}
            src={sharedPreviewPath(id, index)}
            alt={title}
            fill
            unoptimized
            loading="eager"
            draggable={false}
            onError={() => setFailed(true)}
            className="object-contain select-none"
          />
        )}
      </div>
      <div className="flex items-center gap-2 rounded-md bg-background/80 p-1 backdrop-blur">
        {count > 1 && (
          <>
            <Button variant="ghost" size="icon" aria-label={t("previousSlide")} onClick={() => move(-1)}>
              <ChevronLeftIcon className="size-5 stroke-[1.5]" />
            </Button>
            <span aria-live="polite" className="min-w-14 text-center text-sm tabular-nums">
              {t("slideOf", { current: index + 1, total: count })}
            </span>
            <Button variant="ghost" size="icon" aria-label={t("nextSlide")} onClick={() => move(1)}>
              <ChevronRightIcon className="size-5 stroke-[1.5]" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import { ZoomInIcon as ZoomIn } from "@/components/icons/zoom-in";
import { ZoomOutIcon as ZoomOut } from "@/components/icons/zoom-out";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { clampZoom } from "@/components/canvas/zoom-controls";
import { mobileGlassPill } from "@/components/studio/ui/mobile-glass";
import { useCanvasStore } from "@/store/useCanvasStore";
import { cn } from "@/lib/utils";

/** Compact horizontal zoom strip for the phone editor (above the dock). */
export function EditorPhoneZoom() {
  const zoom = useCanvasStore((s) => s.zoom);
  const setZoom = useCanvasStore((s) => s.setZoom);
  const t = useTranslations("editor.zoom");

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4 md:hidden">
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-0.5 p-1",
          mobileGlassPill,
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          onClick={() => setZoom(clampZoom(zoom - 10))}
          title={t("out")}
          aria-label={t("out")}
        >
          <ZoomOut className="size-5 stroke-[1.5]" />
        </Button>
        <button
          type="button"
          className="flex h-9 min-w-11 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-normal tabular-nums text-foreground hover:bg-muted/40"
          onClick={() => setZoom(100)}
          title={t("reset")}
          aria-label={t("reset")}
        >
          {Math.round(zoom)}
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          onClick={() => setZoom(clampZoom(zoom + 10))}
          title={t("in")}
          aria-label={t("in")}
        >
          <ZoomIn className="size-5 stroke-[1.5]" />
        </Button>
      </div>
    </div>
  );
}

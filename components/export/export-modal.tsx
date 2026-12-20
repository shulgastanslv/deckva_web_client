"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import JSZip from "jszip";

import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { DownloadIcon as Download } from "@/components/icons/download";
import { useInfinityManager } from "@/context/infinity-canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectSceneBox } from "@/lib/infinity/frame-parent";
import { listMarkedObjects } from "@/lib/studio/publish-marks";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type ExportFormat = "png" | "jpeg" | "pdf" | "zip";
type ExportScope = "frame" | "carousel";

const FORMAT_ORDER: ExportFormat[] = ["png", "jpeg", "pdf", "zip"];

type FrameRect = {
  id: string;
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

function safeFilename(base: string) {
  return (
    base
      .trim()
      .replace(/[^\w\-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "frame"
  );
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(",");
  const raw = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const binary = atob(raw);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(href);
}

async function loadImage(url: string) {
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("image"));
    img.src = url;
  });
  return img;
}

export function ExportModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNeedAuth?: () => void;
}) {
  const t = useTranslations("dialogs.export");
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [scope, setScope] = useState<ExportScope>("frame");
  const [busy, setBusy] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);
  const [frameCount, setFrameCount] = useState(0);
  const [selectedFrameCount, setSelectedFrameCount] = useState(0);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      return;
    }
    const frames = manager?.listFrameRects() ?? [];
    const selectedFrames = manager?.listSelectedFrameRects() ?? [];
    const marked = manager ? listMarkedObjects(manager) : [];
    const selection = Boolean(manager?.captureSelectionDataUrl("png"));
    setFrameCount(Math.max(frames.length, marked.length));
    setSelectedFrameCount(marked.length > 0 ? marked.length : selectedFrames.length);
    setHasSelection(selection || selectedFrames.length > 0 || marked.length > 0);
    const carouselReady = marked.length > 1 || selectedFrames.length > 1;
    setScope(
      carouselReady || marked.length > 0 || (!selection && frames.length > 0)
        ? "carousel"
        : "frame",
    );
    if (carouselReady || marked.length > 1) setFormat("zip");
    else setFormat("png");
  }, [open, manager]);

  const baseName = safeFilename(canvasTitle || "canvas");
  const carouselFrames = (): FrameRect[] => {
    if (!manager) return [];
    const marked = listMarkedObjects(manager);
    if (marked.length > 0) {
      return marked.map((obj, index) => {
        const box = objectSceneBox(obj);
        const meta = obj as { name?: string; infinityObjectId?: string };
        return {
          id: meta.infinityObjectId || `slide_${index + 1}`,
          name:
            typeof meta.name === "string" && meta.name && meta.name !== "frame"
              ? meta.name
              : `slide-${index + 1}`,
          left: box.left,
          top: box.top,
          width: box.width,
          height: box.height,
        };
      });
    }
    const selected = manager.listSelectedFrameRects();
    if (selected.length > 1) return selected;
    return manager.listFrameRects();
  };

  const captureSlide = (frame: FrameRect, nextFormat: "png" | "jpeg") => {
    if (!manager) return null;
    const marked = listMarkedObjects(manager).find((obj) => {
      const id = (obj as { infinityObjectId?: string }).infinityObjectId;
      return id === frame.id;
    });
    if (marked && !isInfinityFrame(marked)) {
      return manager.captureObjectDataUrl(marked, nextFormat);
    }
    return manager.captureFrameDataUrl(frame, nextFormat);
  };

  const downloadCarouselZip = async (nextFormat: "png" | "jpeg") => {
    if (!manager) return false;
    const frames = carouselFrames();
    if (frames.length === 0) {
      toast.error(t("noFrames"));
      return false;
    }
    const zip = new JSZip();
    let index = 0;
    const ext = nextFormat === "jpeg" ? "jpg" : "png";
    for (const frame of frames) {
      const url = captureSlide(frame, nextFormat);
      if (!url) continue;
      index += 1;
      const name = safeFilename(frame.name || `slide-${index}`);
      zip.file(
        `${String(index).padStart(2, "0")}-${name}.${ext}`,
        dataUrlToBytes(url),
      );
    }
    if (index === 0) {
      toast.error(t("noFrames"));
      return false;
    }
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `${baseName}.zip`);
    return true;
  };

  const downloadCarouselPdf = async () => {
    if (!manager) return false;
    const frames = carouselFrames();
    if (frames.length === 0) {
      toast.error(t("noFrames"));
      return false;
    }
    let pdf: jsPDF | null = null;
    for (const frame of frames) {
      const url = captureSlide(frame, "png");
      if (!url) continue;
      const img = await loadImage(url);
      const orientation = img.width >= img.height ? "landscape" : "portrait";
      if (!pdf) {
        pdf = new jsPDF({
          orientation,
          unit: "px",
          format: [img.width, img.height],
          hotfixes: ["px_scaling"],
        });
      } else {
        pdf.addPage([img.width, img.height], orientation);
      }
      pdf.addImage(url, "PNG", 0, 0, img.width, img.height);
    }
    if (!pdf) {
      toast.error(t("noFrames"));
      return false;
    }
    pdf.save(`${baseName}.pdf`);
    return true;
  };

  const runExport = async () => {
    if (!manager || busy) return;
    setBusy(true);
    try {
      if (scope === "carousel") {
        if (format === "pdf") {
          if (await downloadCarouselPdf()) onOpenChange(false);
          return;
        }
        if (await downloadCarouselZip(format === "jpeg" ? "jpeg" : "png")) {
          onOpenChange(false);
        }
        return;
      }

      if (format === "png" || format === "jpeg") {
        const url = manager.captureSelectionDataUrl(format);
        if (!url) {
          toast.error(t("nothingSelected"));
          return;
        }
        manager.downloadDataUrl(
          url,
          `${baseName}.${format === "jpeg" ? "jpg" : "png"}`,
        );
        onOpenChange(false);
        return;
      }

      if (format === "pdf") {
        const url = manager.captureSelectionDataUrl("png");
        if (!url) {
          toast.error(t("nothingSelected"));
          return;
        }
        const img = await loadImage(url);
        const pdf = new jsPDF({
          orientation: img.width >= img.height ? "landscape" : "portrait",
          unit: "px",
          format: [img.width, img.height],
          hotfixes: ["px_scaling"],
        });
        pdf.addImage(url, "PNG", 0, 0, img.width, img.height);
        pdf.save(`${baseName}.pdf`);
        onOpenChange(false);
        return;
      }

      if (await downloadCarouselZip("png")) onOpenChange(false);
    } catch {
      toast.error(t("failed"));
    } finally {
      setBusy(false);
    }
  };

  const canDownload =
    scope === "carousel" ? frameCount > 0 : hasSelection || format === "zip";

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="border-0 p-5 shadow-none md:max-w-sm"
    >
        <ResponsiveModalHeader>
          <ResponsiveModalTitle className="text-[15px] font-normal tracking-tight">
            {t("title")}
          </ResponsiveModalTitle>
          <ResponsiveModalDescription className="text-[13px] text-muted-foreground">
            {scope === "carousel" ? t("carouselHint") : t("selectionHint")}
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>

        {frameCount > 0 ? (
          <div className="mt-2">
            <p className="mb-1.5 text-[12px] text-muted-foreground">{t("scope")}</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ["frame", t("scopeFrame")],
                  ["carousel", t("scopeCarousel")],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={cn(
                    "rounded-md px-2 py-2 text-[13px] font-normal transition-colors",
                    scope === id
                      ? "bg-muted/60 text-foreground"
                      : "bg-muted/40 text-foreground hover:bg-muted/50",
                  )}
                  onClick={() => setScope(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            {scope === "carousel" ? (
              <p className="mt-2 text-[12px] text-muted-foreground">
                {selectedFrameCount > 1
                  ? t("carouselSelectedHint", { count: selectedFrameCount })
                  : t("carouselAllHint", { count: frameCount })}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-2">
          <p className="mb-1.5 text-[12px] text-muted-foreground">{t("format")}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {FORMAT_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                className={cn(
                  "rounded-md px-2 py-2 text-[13px] font-normal transition-colors",
                  format === id
                    ? "bg-muted/60 text-foreground"
                    : "bg-muted/40 text-foreground hover:bg-muted/50",
                )}
                onClick={() => setFormat(id)}
              >
                {t(id)}
              </button>
            ))}
          </div>
          {format === "pdf" ? (
            <p className="mt-2 text-[12px] text-muted-foreground">
              {scope === "carousel" ? t("pdfCarouselHint") : t("pdfHint")}
            </p>
          ) : null}
          {format === "zip" || (scope === "carousel" && format !== "pdf") ? (
            <p className="mt-2 text-[12px] text-muted-foreground">{t("zipHint")}</p>
          ) : null}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            {tc("cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            className="gap-1.5"
            disabled={busy || !canDownload}
            onClick={() => void runExport()}
          >
            <Download className="size-5 stroke-[1.5]" />
            {busy ? t("exporting") : t("download")}
          </Button>
        </div>
    </ResponsiveModal>
  );
}

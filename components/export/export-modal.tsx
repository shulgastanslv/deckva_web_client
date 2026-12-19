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
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type ExportFormat = "png" | "jpeg" | "pdf" | "zip";

const FORMAT_ORDER: ExportFormat[] = ["png", "jpeg", "pdf", "zip"];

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
  const [busy, setBusy] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      return;
    }
    const frames = manager?.listSelectedFrameRects() ?? [];
    setHasSelection(
      Boolean(manager?.captureSelectionDataUrl("png")) || frames.length > 0,
    );
    if ((manager?.getActiveObjects().length ?? 0) > 1 && frames.length > 1) {
      setFormat("zip");
    }
  }, [open, manager]);

  const baseName = safeFilename(canvasTitle || "canvas");

  const runExport = async () => {
    if (!manager || busy) return;
    setBusy(true);
    try {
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
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("image"));
          img.src = url;
        });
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

      const selectedFrames = manager.listSelectedFrameRects();
      const frames =
        selectedFrames.length > 0 ? selectedFrames : manager.listFrameRects();
      if (frames.length === 0) {
        toast.error(t("noFrames"));
        return;
      }
      const zip = new JSZip();
      let index = 0;
      for (const frame of frames) {
        const url = manager.captureFrameDataUrl(frame, "png");
        if (!url) continue;
        index += 1;
        const name = safeFilename(frame.name || `frame-${index}`);
        zip.file(
          `${String(index).padStart(2, "0")}-${name}.png`,
          dataUrlToBytes(url),
        );
      }
      if (index === 0) {
        toast.error(t("noFrames"));
        return;
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = `${baseName}.zip`;
      anchor.click();
      URL.revokeObjectURL(href);
      onOpenChange(false);
    } catch {
      toast.error(t("failed"));
    } finally {
      setBusy(false);
    }
  };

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
            {t("selectionHint")}
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>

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
            <p className="mt-2 text-[12px] text-muted-foreground">{t("pdfHint")}</p>
          ) : null}
          {format === "zip" ? (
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
            disabled={busy || (!hasSelection && format !== "zip")}
            onClick={() => void runExport()}
          >
            <Download className="size-5 stroke-[1.5]" />
            {busy ? t("exporting") : t("download")}
          </Button>
        </div>
    </ResponsiveModal>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import type { FabricObject } from "fabric";

import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { CheckIcon as Check } from "@/components/icons/check";
import { DownloadIcon as Download } from "@/components/icons/download";
import { useInfinityManager } from "@/context/infinity-canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  listPublishObjects,
  readObjectMarkId,
} from "@/lib/studio/publish-marks";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type ExportFormat = "png" | "jpeg" | "pdf" | "zip";

const FORMAT_ORDER: ExportFormat[] = ["png", "jpeg", "pdf", "zip"];

type ExportItem = {
  id: string;
  label: string;
  obj: FabricObject;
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

function objectLabel(obj: FabricObject, index: number) {
  const meta = obj as FabricObject & { name?: string; text?: string };
  if (typeof meta.text === "string" && meta.text.trim()) {
    return meta.text.replace(/\s+/g, " ").trim().slice(0, 42);
  }
  if (
    typeof meta.name === "string" &&
    meta.name.trim() &&
    meta.name !== "frame"
  ) {
    return meta.name.trim();
  }
  if (isInfinityFrame(obj)) return `Frame ${index + 1}`;
  if (obj.type === "image" || obj.type === "Image") return `Image ${index + 1}`;
  return `Item ${index + 1}`;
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
  const [items, setItems] = useState<ExportItem[]>([]);
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      return;
    }
    const objects = manager ? listPublishObjects(manager) : [];
    const next = objects.map((obj, index) => ({
      id: manager?.ensureObjectId(obj) || readObjectMarkId(obj) || `item-${index}`,
      label: objectLabel(obj, index),
      obj,
    }));
    setItems(next);
    setChecked(next.map((item) => item.id));
    setFormat(next.length > 1 ? "zip" : "png");
  }, [open, manager]);

  const baseName = safeFilename(canvasTitle || "canvas");
  const selectedItems = items.filter((item) => checked.includes(item.id));

  const captureItem = (item: ExportItem, nextFormat: "png" | "jpeg") =>
    manager?.captureObjectDataUrl(item.obj, nextFormat) ?? null;

  const downloadZip = async (nextFormat: "png" | "jpeg") => {
    if (selectedItems.length === 0) {
      toast.error(t("nothingSelected"));
      return false;
    }
    const zip = new JSZip();
    let index = 0;
    const ext = nextFormat === "jpeg" ? "jpg" : "png";
    for (const item of selectedItems) {
      const url = captureItem(item, nextFormat);
      if (!url) continue;
      index += 1;
      zip.file(
        `${String(index).padStart(2, "0")}-${safeFilename(item.label)}.${ext}`,
        dataUrlToBytes(url),
      );
    }
    if (index === 0) {
      toast.error(t("nothingSelected"));
      return false;
    }
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `${baseName}.zip`);
    return true;
  };

  const downloadPdf = async () => {
    if (selectedItems.length === 0) {
      toast.error(t("nothingSelected"));
      return false;
    }
    let pdf: jsPDF | null = null;
    for (const item of selectedItems) {
      const url = captureItem(item, "png");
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
      toast.error(t("nothingSelected"));
      return false;
    }
    pdf.save(`${baseName}.pdf`);
    return true;
  };

  const runExport = async () => {
    if (!manager || busy) return;
    setBusy(true);
    try {
      if (selectedItems.length === 0) {
        toast.error(t("nothingSelected"));
        return;
      }
      if (format === "pdf") {
        if (await downloadPdf()) onOpenChange(false);
        return;
      }
      if (format === "zip" || selectedItems.length > 1) {
        if (await downloadZip(format === "jpeg" ? "jpeg" : "png")) {
          onOpenChange(false);
        }
        return;
      }
      const item = selectedItems[0]!;
      const url = captureItem(item, format === "jpeg" ? "jpeg" : "png");
      if (!url) {
        toast.error(t("nothingSelected"));
        return;
      }
      manager.downloadDataUrl(
        url,
        `${safeFilename(item.label)}.${format === "jpeg" ? "jpg" : "png"}`,
      );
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
          {t("itemsHint")}
        </ResponsiveModalDescription>
      </ResponsiveModalHeader>

      <div className="mt-2">
        <p className="mb-1.5 text-[12px] text-muted-foreground">{t("items")}</p>
        {items.length === 0 ? (
          <p className="rounded-md bg-muted/40 px-3 py-2.5 text-[13px] font-normal text-muted-foreground">
            {t("previewEmpty")}
          </p>
        ) : (
          <div className="flex max-h-52 flex-col gap-1 overflow-y-auto">
            {items.map((item) => {
              const on = checked.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={on}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] font-normal transition-colors",
                    on
                      ? "bg-muted/50 text-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/40",
                  )}
                  onClick={() =>
                    setChecked((prev) =>
                      prev.includes(item.id)
                        ? prev.filter((id) => id !== item.id)
                        : [...prev, item.id],
                    )
                  }
                >
                  <span
                    className={cn(
                      "inline-flex size-5 shrink-0 items-center justify-center rounded-md",
                      on
                        ? "bg-foreground text-background"
                        : "bg-background text-muted-foreground",
                    )}
                  >
                    {on ? <Check className="size-3.5 stroke-[1.5]" /> : null}
                  </span>
                  <span className="min-w-0 truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3">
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
            {selectedItems.length > 1 ? t("pdfCarouselHint") : t("pdfHint")}
          </p>
        ) : null}
        {format === "zip" || selectedItems.length > 1 ? (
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
          disabled={busy || selectedItems.length === 0}
          onClick={() => void runExport()}
        >
          <Download className="size-5 stroke-[1.5]" />
          {busy ? t("exporting") : t("download")}
        </Button>
      </div>
    </ResponsiveModal>
  );
}

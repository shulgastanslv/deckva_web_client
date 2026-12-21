"use client";

import { useEffect, useMemo, useState } from "react";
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
import { DownloadIcon as Download } from "@/components/icons/download";
import { useInfinityManager } from "@/context/infinity-canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  exportItemLabel,
  safeExportFilename,
} from "@/lib/infinity/export-heading";
import {
  captureFrameCompositeDataUrl,
  prepareSlideCapture,
} from "@/lib/infinity/manager/capture";
import {
  listCarouselGroups,
  resolvePublishCarouselGroup,
} from "@/lib/studio/carousel-groups";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type ExportFormat = "png" | "jpeg" | "pdf" | "zip";
type ExportScope = "carousels" | "slides" | "elements";

const FORMAT_ORDER: ExportFormat[] = ["png", "jpeg", "pdf", "zip"];
const SCOPE_ORDER: ExportScope[] = ["carousels", "slides", "elements"];

type ExportItem = {
  id: string;
  label: string;
  obj: FabricObject;
  groupId?: string;
  groupLabel?: string;
  thumb?: string;
};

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

function objectId(manager: { ensureObjectId: (obj: FabricObject) => string | null }, obj: FabricObject, fallback: string) {
  return manager.ensureObjectId(obj) || fallback;
}

function isLooseElement(obj: FabricObject) {
  if (isInfinityFrame(obj)) return false;
  const frameId = (obj as { infinityFrameId?: string }).infinityFrameId;
  return !(typeof frameId === "string" && frameId.trim());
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
  const [scope, setScope] = useState<ExportScope>("carousels");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [carouselItems, setCarouselItems] = useState<ExportItem[]>([]);
  const [slideItems, setSlideItems] = useState<ExportItem[]>([]);
  const [elementItems, setElementItems] = useState<ExportItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) {
      setBusy(false);
      setLoading(false);
      return;
    }
    if (!manager) {
      setCarouselItems([]);
      setSlideItems([]);
      setElementItems([]);
      setSelected(new Set());
      return;
    }
    let cancelled = false;
    setLoading(true);
    void (async () => {
      await prepareSlideCapture(manager);
      if (cancelled) return;
      const groups = listCarouselGroups(manager);
      const preferred = resolvePublishCarouselGroup(manager);
      const nextCarousels: ExportItem[] = [];
      const nextSlides: ExportItem[] = [];
      for (const [groupIndex, group] of groups.entries()) {
        const groupLabel =
          group.topic?.trim() ||
          t("carouselGroup", { n: groupIndex + 1 });
        for (const [slideIndex, obj] of group.slides.entries()) {
          const id = objectId(manager, obj, `${group.id}-${slideIndex}`);
          const thumb = isInfinityFrame(obj)
            ? captureFrameCompositeDataUrl(manager, obj, "jpeg", 0.7) ?? undefined
            : manager.captureObjectDataUrl(obj, "jpeg", 0.7) ?? undefined;
          const item: ExportItem = {
            id,
            label: exportItemLabel({
              manager,
              obj,
              index: slideIndex,
              total: group.slides.length,
              canvasTitle,
            }),
            obj,
            groupId: group.id,
            groupLabel,
            thumb,
          };
          nextCarousels.push(item);
          nextSlides.push(item);
        }
      }
      const loose = manager.getObjects().filter(isLooseElement);
      const nextElements = loose.map((obj, index) => ({
        id: objectId(manager, obj, `element-${index}`),
        label: exportItemLabel({
          manager,
          obj,
          index,
          total: loose.length,
          canvasTitle,
        }),
        obj,
        thumb: manager.captureObjectDataUrl(obj, "jpeg", 0.7) ?? undefined,
      }));
      if (cancelled) return;
      setCarouselItems(nextCarousels);
      setSlideItems(nextSlides);
      setElementItems(nextElements);

      const selectedIds = new Set(
        manager
          .getActiveObjects()
          .map((obj) => manager.ensureObjectId(obj))
          .filter((id): id is string => Boolean(id)),
      );
      const selectedFrames = manager
        .getActiveObjects()
        .filter((obj) => isInfinityFrame(obj))
        .map((obj) => manager.ensureObjectId(obj))
        .filter((id): id is string => Boolean(id));

      let nextScope: ExportScope = "carousels";
      let nextSelected = new Set<string>();
      if (selectedIds.size > 0 && [...selectedIds].every((id) => nextElements.some((item) => item.id === id))) {
        nextScope = "elements";
        nextSelected = selectedIds;
      } else if (selectedFrames.length > 0) {
        nextScope = selectedFrames.length === nextSlides.length ? "carousels" : "slides";
        nextSelected = new Set(selectedFrames);
      } else if (preferred) {
        nextSelected = new Set(
          nextCarousels
            .filter((item) => item.groupId === preferred.id)
            .map((item) => item.id),
        );
      } else if (nextCarousels.length > 0) {
        nextSelected = new Set(nextCarousels.map((item) => item.id));
      } else if (nextElements.length > 0) {
        nextScope = "elements";
        nextSelected = new Set(nextElements.map((item) => item.id));
      }
      setScope(nextScope);
      setSelected(nextSelected);
      setFormat(nextSelected.size > 1 ? "zip" : "png");
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, manager, canvasTitle, t]);

  const items =
    scope === "elements"
      ? elementItems
      : scope === "slides"
        ? slideItems
        : carouselItems;
  const selectedItems = items.filter((item) => selected.has(item.id));
  const grouped = useMemo(() => {
    if (scope !== "carousels") return [];
    const map = new Map<string, ExportItem[]>();
    for (const item of carouselItems) {
      const key = item.groupId ?? item.id;
      const bucket = map.get(key) ?? [];
      bucket.push(item);
      map.set(key, bucket);
    }
    return [...map.entries()].map(([id, groupItems]) => ({
      id,
      label: groupItems[0]?.groupLabel ?? t("scopeCarousel"),
      items: groupItems,
    }));
  }, [carouselItems, scope, t]);

  const baseName = safeExportFilename(canvasTitle || "carousel");

  const captureItem = (item: ExportItem, nextFormat: "png" | "jpeg") => {
    if (!manager) return null;
    if (isInfinityFrame(item.obj)) {
      return captureFrameCompositeDataUrl(manager, item.obj, nextFormat);
    }
    return manager.captureObjectDataUrl(item.obj, nextFormat);
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleGroup = (groupItems: ExportItem[]) => {
    const ids = groupItems.map((item) => item.id);
    const allOn = ids.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (allOn) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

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
        `${String(index).padStart(2, "0")}-${safeExportFilename(item.label, "slide")}.${ext}`,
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
      await prepareSlideCapture(manager);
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
        `${safeExportFilename(item.label, baseName)}.${format === "jpeg" ? "jpg" : "png"}`,
      );
      onOpenChange(false);
    } catch {
      toast.error(t("failed"));
    } finally {
      setBusy(false);
    }
  };

  const renderRow = (item: ExportItem, index: number) => (
    <label
      key={item.id}
      className="flex cursor-pointer items-center gap-2.5 rounded-md bg-muted/40 px-2.5 py-2 text-[13px] font-normal text-foreground"
    >
      <input
        type="checkbox"
        className="size-3.5 accent-foreground"
        checked={selected.has(item.id)}
        onChange={() => toggle(item.id)}
      />
      {item.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.thumb}
          alt=""
          className="h-10 w-8 shrink-0 rounded-sm object-cover"
        />
      ) : (
        <span className="h-10 w-8 shrink-0 rounded-sm bg-muted/60" />
      )}
      <span className="w-5 shrink-0 text-[12px] text-muted-foreground">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="min-w-0 truncate">{item.label}</span>
    </label>
  );

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="border-0 p-5 shadow-none md:max-w-md"
    >
      <ResponsiveModalHeader>
        <ResponsiveModalTitle className="text-[15px] font-normal tracking-tight">
          {t("title")}
        </ResponsiveModalTitle>
        <ResponsiveModalDescription className="text-[13px] text-muted-foreground">
          {t("scopeHint")}
        </ResponsiveModalDescription>
      </ResponsiveModalHeader>

      <div className="mt-2">
        <p className="mb-1.5 text-[12px] text-muted-foreground">{t("scope")}</p>
        <div className="grid grid-cols-3 gap-1.5">
          {SCOPE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={cn(
                "rounded-md px-2 py-2 text-[13px] font-normal transition-colors",
                scope === id
                  ? "bg-muted/60 text-foreground"
                  : "bg-muted/40 text-foreground hover:bg-muted/50",
              )}
              onClick={() => {
                setScope(id);
                const nextItems =
                  id === "elements"
                    ? elementItems
                    : id === "slides"
                      ? slideItems
                      : carouselItems;
                setSelected(new Set(nextItems.map((item) => item.id)));
                setFormat(nextItems.length > 1 ? "zip" : "png");
              }}
            >
              {t(id === "carousels" ? "scopeCarousels" : id === "slides" ? "scopeSlides" : "scopeElements")}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-[12px] text-muted-foreground">{t("items")}</p>
        {loading ? (
          <p className="rounded-md bg-muted/40 px-3 py-2.5 text-[13px] font-normal text-muted-foreground">
            {t("preparing")}
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-md bg-muted/40 px-3 py-2.5 text-[13px] font-normal text-muted-foreground">
            {scope === "elements" ? t("emptyElements") : t("noFrames")}
          </p>
        ) : scope === "carousels" ? (
          <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
            {grouped.map((group) => (
              <div key={group.id} className="space-y-1">
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-md px-1 py-1 text-left text-[12px] text-muted-foreground hover:text-foreground"
                  onClick={() => toggleGroup(group.items)}
                >
                  <span className="truncate">{group.label}</span>
                  <span>
                    {t("slideCount", { count: group.items.length })}
                  </span>
                </button>
                {group.items.map((item, index) => renderRow(item, index))}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
            {items.map((item, index) => renderRow(item, index))}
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
          disabled={busy || loading || selectedItems.length === 0}
          onClick={() => void runExport()}
        >
          <Download className="size-5 stroke-[1.5]" />
          {busy ? t("exporting") : t("download")}
        </Button>
      </div>
    </ResponsiveModal>
  );
}

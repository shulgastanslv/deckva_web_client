"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckIcon as Check } from "@/components/icons/check";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { DownloadIcon as Download } from "@/components/icons/download";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { ShareIcon as Share2 } from "@/components/icons/share";
import { useTranslations } from "next-intl";
import { useSlidesController } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useProject } from "@/hooks/use-project";
import { useSession } from "next-auth/react";
import { setProjectPublic } from "@/actions/projects";
import { signalProjectVisibilityChanged } from "@/lib/studio/queries";
import { trackEvent } from "@/lib/analytics";
import { messages } from "@/lib/messages";
import { pushMyNotification } from "@/lib/notifications/client";
import { reportError } from "@/lib/report-error";
import { cn } from "@/lib/utils";
import {
  copyImageToClipboard,
  downloadSlidesAsPdf,
  downloadSlidesAsZip,
  downloadSlidesSeparately,
  renderSlidesToImages,
  type ExportFormat,
  type ImageExportFormat,
  type RenderedSlide,
} from "@/lib/export/carousel";
import {
  blobToShareFile,
  canNativeShareFiles,
  nativeShareFiles,
} from "@/lib/share/social";

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNeedAuth?: () => void;
  /** Applied each time the dialog opens. */
  initialScope?: "all" | "marked";
}

type PackMode = "zip" | "files";
type ScaleOption = 1 | 2;
type Panel = "download" | "share";

function Segmented<T extends string | number>({
  value,
  options,
  disabled,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  disabled?: boolean;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-md bg-muted/50 p-0.5">
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          disabled={disabled}
          onClick={() => onChange(opt.value)}
          className={cn(
            "h-8 flex-1 rounded-md text-[13px] transition-colors disabled:opacity-50",
            value === opt.value
              ? "bg-background font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[12px] font-normal text-muted-foreground">
      {children}
    </span>
  );
}

export function ExportModal({
  open,
  onOpenChange,
  onNeedAuth,
  initialScope,
}: ExportModalProps) {
  const t = useTranslations("dialogs.export");
  const slidesController = useSlidesController();
  const slides = useCanvasStore((s) => s.slides);
  const markedSlideIds = useCanvasStore((s) => s.markedSlideIds);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const projectTitle = useCanvasStore((s) => s.projectTitle);
  const { status } = useSession();
  const { currentProjectId, persist } = useProject();

  const [panel, setPanel] = useState<Panel>("download");
  const [format, setFormat] = useState<ExportFormat>("png");
  const [pack, setPack] = useState<PackMode>("zip");
  const [scale, setScale] = useState<ScaleOption>(2);
  const [scope, setScope] = useState<"all" | "marked">("all");
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [linkBusy, setLinkBusy] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [nativeShareOk, setNativeShareOk] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const initialScopeRef = useRef(initialScope);
  initialScopeRef.current = initialScope;

  useEffect(() => {
    if (!open) return;
    const next = initialScopeRef.current;
    if (next) setScope(next);
  }, [open]);
  const renderedRef = useRef<RenderedSlide[] | null>(null);

  useEffect(() => {
    setNativeShareOk(canNativeShareFiles());
  }, []);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      abortRef.current = null;
      setExporting(false);
      setProgress(0);
      setDone(false);
      setError(null);
      setPreview(null);
      setCopied(false);
      setSharing(false);
      setLinkBusy(false);
      renderedRef.current = null;
      setPanel("download");
      return;
    }

    slidesController?.saveCurrent();
    const state = useCanvasStore.getState();
    const first =
      scope === "marked"
        ? state.slides.find((s) => markedSlideIds.includes(s.id)) ?? state.slides[0]
        : state.slides[0];
    if (!first) return;

    let cancelled = false;
    void renderSlidesToImages(
      [{ id: first.id, canvasJSON: first.canvasJSON }],
      state.canvasDimensions,
      { format: "png", multiplier: 1 },
    ).then((rows) => {
      if (cancelled) return;
      setPreview(rows[0]?.dataUrl ?? null);
    });

    return () => {
      cancelled = true;
    };
  }, [open, scope, markedSlideIds, slidesController]);

  const sizeLabel = useMemo(() => {
    const w = canvasDimensions.width * scale;
    const h = canvasDimensions.height * scale;
    return `${w}×${h}`;
  }, [canvasDimensions, scale]);

  const exportSlides = useMemo(
    () =>
      scope === "marked"
        ? slides.filter((slide) => markedSlideIds.includes(slide.id))
        : slides,
    [scope, slides, markedSlideIds],
  );

  const ensureShareLink = async (): Promise<string | null> => {
    if (status !== "authenticated") {
      onNeedAuth?.();
      return null;
    }
    setLinkBusy(true);
    setError(null);
    try {
      let id = currentProjectId;
      if (!id) {
        const res = await persist();
        if (!res.success || !("projectId" in res) || !res.projectId) {
          setError(messages.errors.saveFirst);
          return null;
        }
        id = res.projectId;
      }
      const pub = await setProjectPublic(id, true);
      if (!pub.success) {
        setError(messages.errors.publicLink);
        return null;
      }
      useCanvasStore.getState().setProjectIsPublic(true);
      signalProjectVisibilityChanged();
      const url = `${window.location.origin}/view/${id}`;
      setShareUrl(url);
      return url;
    } finally {
      setLinkBusy(false);
    }
  };

  const imageFormat: ImageExportFormat = format === "pdf" ? "png" : format;

  const renderExport = async (): Promise<RenderedSlide[] | null> => {
    if (exportSlides.length === 0) return null;
    slidesController?.saveCurrent();
    const state = useCanvasStore.getState();
    const controller = new AbortController();
    abortRef.current = controller;
    setExporting(true);
    setProgress(0);
    setError(null);
    setDone(false);

    try {
      const rendered = await renderSlidesToImages(
        state.slides
          .filter((slide) => exportSlides.some((chosen) => chosen.id === slide.id))
          .map((s) => ({ id: s.id, canvasJSON: s.canvasJSON })),
        state.canvasDimensions,
        {
          format: imageFormat,
          quality: imageFormat === "jpeg" ? 0.92 : 1,
          multiplier: scale,
          signal: controller.signal,
          onProgress: (doneCount, total) => {
            setProgress(Math.round((doneCount / total) * 100));
          },
        },
      );
      renderedRef.current = rendered;
      if (rendered[0]?.dataUrl) setPreview(rendered[0].dataUrl);
      return rendered;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return null;
      const message = err instanceof Error ? err.message : messages.errors.exportFailed;
      reportError(err, message);
      setError(message);
      return null;
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleDownload = async () => {
    if (exporting || exportSlides.length === 0) return;
    const rendered = await renderExport();
    if (!rendered || rendered.length === 0) return;
    const state = useCanvasStore.getState();
    const title = state.projectTitle;
    if (format === "pdf") {
      await downloadSlidesAsPdf(rendered, title, {
        width: state.canvasDimensions.width * scale,
        height: state.canvasDimensions.height * scale,
      });
    } else if (pack === "zip") {
      await downloadSlidesAsZip(rendered, title, imageFormat);
    } else {
      downloadSlidesSeparately(rendered, title, imageFormat);
    }
    trackEvent("carousel_exported", {
      pack: format === "pdf" ? "pdf" : pack,
      format,
      slides: rendered.length,
    });
    void pushMyNotification("exported", {
      projectId: state.currentProjectId ?? undefined,
      title,
    });
    setDone(true);
  };

  const handleCopyFirst = async () => {
    if (exporting || exportSlides.length === 0) return;
    const rendered = renderedRef.current ?? (await renderExport());
    if (!rendered?.[0]) return;
    try {
      await copyImageToClipboard(rendered[0].blob);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (err) {
      const message = err instanceof Error ? err.message : messages.errors.copy;
      reportError(err, message);
      setError(message);
    }
  };

  const handleNativeShare = async () => {
    if (sharing || exportSlides.length === 0) return;
    setSharing(true);
    setError(null);
    try {
      const rendered = renderedRef.current ?? (await renderExport());
      if (!rendered || rendered.length === 0) return;
      const ext = imageFormat === "jpeg" ? "jpg" : "png";
      const base = projectTitle.trim() || "carousel";
      const files = rendered.map((slide) =>
        blobToShareFile(
          slide.blob,
          `${base}-${String(slide.index + 1).padStart(2, "0")}.${ext}`,
        ),
      );
      const result = await nativeShareFiles(files, {
        title: projectTitle,
        text: t("shareText"),
      });
      if (result === "unavailable") {
        setError(t("shareUnavailable"));
      }
    } finally {
      setSharing(false);
    }
  };

  const handleCopyLink = async () => {
    const url = shareUrl || (await ensureShareLink());
    if (!url || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (err) {
      const message = err instanceof Error ? err.message : messages.errors.copyLink;
      reportError(err, message);
      setError(message);
    }
  };

  const busy = exporting || sharing || linkBusy;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[400px]">
        <DialogHeader className="space-y-1 px-5 pt-5 text-left">
          <DialogTitle className="text-base font-semibold tracking-tight">
            {t("title")}
          </DialogTitle>
          <p className="text-[13px] text-muted-foreground">
            {scope === "marked"
              ? t("markedCount", { n: exportSlides.length, total: slides.length })
              : t("slideCount", { count: slides.length })}
            {" · "}
            {sizeLabel}
          </p>
        </DialogHeader>

        {preview ? (
          <div className="mx-5 mt-4 overflow-hidden rounded-2xl bg-muted/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt={t("previewAlt")}
              className="mx-auto max-h-40 w-auto object-contain"
            />
          </div>
        ) : null}

        <div className="px-5 pt-4">
          <Segmented
            value={panel}
            disabled={busy}
            onChange={(v) => setPanel(v as Panel)}
            options={[
              { value: "download", label: t("download") },
              { value: "share", label: t("share") },
            ]}
          />
        </div>

        {panel === "download" ? (
          <div className="space-y-3.5 px-5 py-4">
            <div className="space-y-1.5">
              <FieldLabel>{t("slides")}</FieldLabel>
              <Segmented
                value={scope}
                disabled={busy}
                onChange={(value) => setScope(value as "all" | "marked")}
                options={[
                  { value: "all", label: t("all") },
                  {
                    value: "marked",
                    label:
                      markedSlideIds.length > 0
                        ? t("markedN", { n: markedSlideIds.length })
                        : t("marked"),
                  },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel>{t("format")}</FieldLabel>
              <Segmented
                value={format}
                disabled={busy}
                onChange={(v) => setFormat(v as ExportFormat)}
                options={[
                  { value: "png", label: t("png") },
                  { value: "jpeg", label: t("jpeg") },
                  { value: "pdf", label: t("pdf") },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel>{t("scale")}</FieldLabel>
              <Segmented
                value={scale}
                disabled={busy}
                onChange={(v) => setScale(v as ScaleOption)}
                options={[
                  { value: 1, label: "1×" },
                  { value: 2, label: "2×" },
                ]}
              />
            </div>
            {format !== "pdf" ? (
              <div className="space-y-1.5">
                <FieldLabel>{t("pack")}</FieldLabel>
                <Segmented
                  value={pack}
                  disabled={busy}
                  onChange={(v) => setPack(v as PackMode)}
                  options={[
                    { value: "zip", label: t("zip") },
                    { value: "files", label: t("files") },
                  ]}
                />
              </div>
            ) : (
              <p className="text-[13px] text-muted-foreground">{t("pdfHint")}</p>
            )}
            {scope === "marked" && exportSlides.length === 0 && (
              <p className="text-[13px] text-muted-foreground">
                {t("markHint")}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3.5 px-5 py-4">
            <p className="text-[13px] leading-snug text-muted-foreground">
              {t("shareHint")}
            </p>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full rounded-md"
              disabled={busy}
              onClick={() => void handleCopyLink()}
            >
              {linkBusy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
              {linkBusy ? t("preparing") : copied ? t("copied") : t("copyViewLink")}
            </Button>

            {nativeShareOk ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full rounded-md"
                disabled={busy || exportSlides.length === 0}
                onClick={() => void handleNativeShare()}
              >
                {sharing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Share2 className="size-4" />
                )}
                {sharing ? t("preparing") : t("shareImages")}
              </Button>
            ) : null}
          </div>
        )}

        {(exporting || done) && (
          <div className="space-y-1.5 px-5 pb-2">
            <div className="flex justify-between text-[13px] text-muted-foreground">
              <span>{done ? t("done") : t("rendering")}</span>
              <span className="tabular-nums">{progress}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-md bg-muted">
              <div
                className="h-full rounded-md bg-foreground transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <p className="px-5 pb-2 text-[13px] text-destructive">{error}</p>
        )}

        <div className="flex gap-2 px-5 pb-5">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="rounded-md"
            disabled={busy || exportSlides.length === 0}
            onClick={() => void handleCopyFirst()}
            title={t("copyFirstSlide")}
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? t("copied") : t("copy")}
          </Button>
          <Button
            type="button"
            size="lg"
            className="flex-1 rounded-md"
            disabled={busy || exportSlides.length === 0}
            onClick={() => void handleDownload()}
          >
            {exporting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : done ? (
              <Check className="size-4" />
            ) : (
              <Download className="size-4" />
            )}
            {exporting ? t("exporting") : done ? t("downloaded") : t("download")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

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
  exportCarouselGif,
  exportCarouselWebm,
} from "@/lib/export/video";
import {
  blobToShareFile,
  canNativeShareFiles,
  nativeShareFiles,
} from "@/lib/share/social";
import { checkSafeZoneRisk } from "@/lib/export/safe-zone";
import {
  SLIDE_TRANSITIONS,
  type SlideTransitionId,
} from "@/lib/export/video-transitions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PillSlider } from "@/components/ui/pill-slider";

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
  const postPack = useCanvasStore((s) => s.postPack);
  const showSafeZone = useCanvasStore((s) => s.showSafeZone);
  const setShowSafeZone = useCanvasStore((s) => s.setShowSafeZone);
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
  const [secondsPerSlide, setSecondsPerSlide] = useState(2);
  const [transitionSeconds, setTransitionSeconds] = useState(0.45);
  const [transition, setTransition] = useState<SlideTransitionId>("fade");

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

  const imageFormat: ImageExportFormat =
    format === "jpeg" ? "jpeg" : "png";
  const isVideo = format === "webm" || format === "gif";
  const safeZoneRisk = useMemo(
    () =>
      checkSafeZoneRisk(
        exportSlides.map((s) => s.canvasJSON),
        canvasDimensions,
      ),
    [exportSlides, canvasDimensions],
  );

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
    const state = useCanvasStore.getState();
    const title = state.projectTitle;

    if (isVideo) {
      slidesController?.saveCurrent();
      const controller = new AbortController();
      abortRef.current = controller;
      setExporting(true);
      setProgress(0);
      setError(null);
      setDone(false);
      try {
        const payload = state.slides
          .filter((slide) => exportSlides.some((chosen) => chosen.id === slide.id))
          .map((s) => ({ id: s.id, canvasJSON: s.canvasJSON }));
        const onProgress = (doneCount: number, total: number) => {
          setProgress(Math.round((doneCount / total) * 100));
        };
        const videoOpts = {
          title,
          secondsPerSlide,
          transitionSeconds,
          transition,
          onProgress,
          signal: controller.signal,
        };
        if (format === "gif") {
          await exportCarouselGif(payload, state.canvasDimensions, {
            ...videoOpts,
            multiplier: Math.min(1, scale),
          });
        } else {
          await exportCarouselWebm(payload, state.canvasDimensions, {
            ...videoOpts,
            multiplier: scale,
          });
        }
        trackEvent("carousel_exported", {
          pack: format,
          format,
          slides: payload.length,
        });
        void pushMyNotification("exported", {
          projectId: state.currentProjectId ?? undefined,
          title,
        });
        setDone(true);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          const message =
            err instanceof Error ? err.message : messages.errors.exportFailed;
          reportError(err, message);
          setError(message);
        }
      } finally {
        setExporting(false);
        abortRef.current = null;
      }
      return;
    }

    const rendered = await renderExport();
    if (!rendered || rendered.length === 0) return;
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
      <DialogContent className="flex max-h-[100dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-h-[min(92dvh,900px)] sm:max-w-[420px] sm:rounded-3xl">
        <DialogHeader className="shrink-0 space-y-1 px-5 pt-5 text-left">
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

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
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
                  { value: "webm", label: "Video" },
                  { value: "gif", label: "GIF" },
                ]}
              />
            </div>
            {!isVideo ? (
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
            ) : (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <FieldLabel>Transition</FieldLabel>
                  <Select
                    value={transition}
                    onValueChange={(value) =>
                      setTransition(value as SlideTransitionId)
                    }
                    disabled={busy}
                  >
                    <SelectTrigger className="w-full rounded-md">
                      <SelectValue
                        placeholder="Transition"
                      >
                        {
                          SLIDE_TRANSITIONS.find(
                            (item) => item.id === transition,
                          )?.label
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent position="popper" className="w-(--radix-select-trigger-width)">
                      {SLIDE_TRANSITIONS.map((item) => (
                        <SelectItem
                          key={item.id}
                          value={item.id}
                          className="rounded-md"
                        >
                          <span className="flex min-w-0 flex-col items-start gap-0.5 py-0.5">
                            <span>{item.label}</span>
                            <span className="text-[11px] font-normal text-muted-foreground">
                              {item.hint}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <PillSlider
                  label="Seconds / slide"
                  value={secondsPerSlide}
                  min={0.6}
                  max={5}
                  step={0.1}
                  suffix="s"
                  formatValue={(n) => n.toFixed(1)}
                  disabled={busy}
                  onValueChange={setSecondsPerSlide}
                />
                {transition !== "none" ? (
                  <PillSlider
                    label="Transition length"
                    value={transitionSeconds}
                    min={0.15}
                    max={1.2}
                    step={0.05}
                    suffix="s"
                    formatValue={(n) => n.toFixed(2)}
                    disabled={busy}
                    onValueChange={setTransitionSeconds}
                  />
                ) : null}
              </div>
            )}
            {format !== "pdf" && !isVideo ? (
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
            ) : format === "pdf" ? (
              <p className="text-[13px] text-muted-foreground">{t("pdfHint")}</p>
            ) : null}
            {safeZoneRisk.risky ? (
              <div className="space-y-2 rounded-md bg-amber-500/10 px-3 py-2 text-[13px] text-foreground">
                <p>
                  {safeZoneRisk.count} text block
                  {safeZoneRisk.count === 1 ? "" : "s"} may sit in Instagram&apos;s
                  crop or chrome. Check the safe zone before posting.
                </p>
                {!showSafeZone ? (
                  <button
                    type="button"
                    className="text-[13px] font-medium text-foreground underline-offset-2 hover:underline"
                    onClick={() => setShowSafeZone(true)}
                  >
                    Show safe zone on canvas
                  </button>
                ) : null}
              </div>
            ) : null}
            {postPack && (postPack.caption || postPack.hashtags.length || postPack.cta) ? (
              <div className="space-y-2 rounded-md bg-muted/40 px-3 py-2">
                <FieldLabel>Post text</FieldLabel>
                {postPack.caption ? (
                  <p className="whitespace-pre-wrap text-[13px] text-foreground">
                    {postPack.caption}
                  </p>
                ) : null}
                {postPack.cta ? (
                  <p className="text-[13px] text-muted-foreground">CTA: {postPack.cta}</p>
                ) : null}
                {postPack.hashtags.length > 0 ? (
                  <p className="text-[13px] text-muted-foreground">
                    {postPack.hashtags.map((tag) => `#${tag}`).join(" ")}
                  </p>
                ) : null}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="rounded-md"
                  onClick={() => {
                    const text = [
                      postPack.caption,
                      postPack.cta,
                      postPack.hashtags.map((tag) => `#${tag}`).join(" "),
                    ]
                      .filter(Boolean)
                      .join("\n\n");
                    void navigator.clipboard.writeText(text);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  }}
                >
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  Copy caption
                </Button>
              </div>
            ) : null}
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
        </div>

        <div className="flex shrink-0 gap-2 border-t border-border/40 px-5 py-4">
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

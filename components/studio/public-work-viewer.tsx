"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { createMediaAsset } from "@/actions/assets";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import {
  copyPublicWorkAsReference,
  listPublicCanvasSlides,
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { BookmarkIcon as Bookmark } from "@/components/icons/bookmark";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { InfoIcon as Info } from "@/components/icons/info";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { ShareNodesIcon as ShareNodes } from "@/components/icons/share-nodes";
import { XIcon as X } from "@/components/icons/x";
import { publicWorkKey } from "@/components/studio/public-works-masonry";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { studioEditorPath } from "@/lib/keys";
import { messages } from "@/lib/messages";
import {
  fileToDataUrl,
  filterImageFiles,
  MAX_ASSETS,
  MAX_BYTES,
  stashPendingAssetIds,
} from "@/lib/studio/pending-assets";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import { formatLibraryDate } from "@/lib/studio/library-format";
import {
  isPublicWorkFavorite,
  publicWorkSharePath,
  togglePublicWorkFavorite,
} from "@/lib/studio/public-work-favorites";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const GOALS = ["educate", "sell", "announce", "inspire", "other"] as const;
const SLIDE_COUNTS = [4, 6, 8, 10] as const;
const ACCEPT_IMAGES = "image/png,image/jpeg,image/jpg,image/webp,image/gif";

type GoalId = (typeof GOALS)[number];

type LocalUpload = {
  localId: string;
  name: string;
  previewUrl: string;
  file: File;
};

function clipAnswer(value: string) {
  return value.trim().slice(0, 240);
}

export function PublicWorkViewer({
  item,
  items,
  open,
  onOpenChange,
  onSelect,
}: {
  item: PublicFeedItem | null;
  items: PublicFeedItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (item: PublicFeedItem) => void;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("studio.workViewer");
  const tHome = useTranslations("studio.home");
  const tErrors = useTranslations("errors");
  const productInputRef = useRef<HTMLInputElement>(null);
  const brandInputRef = useRef<HTMLInputElement>(null);

  const [brief, setBrief] = useState("");
  const [details, setDetails] = useState("");
  const [goal, setGoal] = useState<GoalId>("educate");
  const [slidesCount, setSlidesCount] = useState<(typeof SLIDE_COUNTS)[number]>(6);
  const [products, setProducts] = useState<LocalUpload[]>([]);
  const [brands, setBrands] = useState<LocalUpload[]>([]);
  const [busy, setBusy] = useState(false);
  const [panel, setPanel] = useState<"info" | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [slides, setSlides] = useState<
    Array<{
      id: string;
      kind: "frame" | "element";
      title: string;
      previewSrc: string;
      width: number | null;
      height: number | null;
    }>
  >([]);
  const [slideIndex, setSlideIndex] = useState(0);

  const language = locale === "en" || locale === "be" ? locale : "ru";
  const kindLabel = (kind: PublicFeedKind) => tHome(`feedKind.${kind}`);

  const related = useMemo(() => {
    if (!item) return [];
    return items
      .filter(
        (row) =>
          publicWorkKey(row) !== publicWorkKey(item) && row.kind === item.kind,
      )
      .slice(0, 6);
  }, [item, items]);

  const index = item
    ? items.findIndex((row) => publicWorkKey(row) === publicWorkKey(item))
    : -1;

  const revokeUploads = (rows: LocalUpload[]) => {
    for (const row of rows) {
      if (row.previewUrl.startsWith("blob:")) URL.revokeObjectURL(row.previewUrl);
    }
  };

  useEffect(() => {
    if (!open) return;
    setBrief("");
    setDetails("");
    setGoal("educate");
    setSlidesCount(6);
    setBusy(false);
    setPanel(null);
    setFavorite(item ? isPublicWorkFavorite(publicWorkKey(item)) : false);
    setSlides([]);
    setSlideIndex(0);
    setProducts((prev) => {
      revokeUploads(prev);
      return [];
    });
    setBrands((prev) => {
      revokeUploads(prev);
      return [];
    });
  }, [open, item]);

  useEffect(() => {
    if (!open || !item) return;
    const canvasId =
      item.kind === "canvas" ? item.id : item.canvasId?.trim() || null;
    if (
      !canvasId ||
      (item.kind !== "canvas" && item.kind !== "frame" && item.kind !== "element")
    ) {
      setSlides([]);
      setSlideIndex(0);
      return;
    }
    let cancelled = false;
    void listPublicCanvasSlides({ canvasId }).then((result) => {
      if (cancelled || result.success === false) return;
      const frames = result.slides.filter((slide) => slide.kind === "frame");
      const nextSlides =
        item.kind === "element"
          ? result.slides.filter((slide) => slide.kind === "element")
          : frames.length > 0
            ? frames
            : result.slides;
      setSlides(nextSlides);
      if (item.kind === "frame" || item.kind === "element") {
        const index = nextSlides.findIndex((slide) => slide.id === item.id);
        setSlideIndex(index >= 0 ? index : 0);
        return;
      }
      setSlideIndex(0);
    });
    return () => {
      cancelled = true;
    };
  }, [open, item]);

  useEffect(() => {
    return () => {
      revokeUploads(products);
      revokeUploads(brands);
    };
    // Revoke only on unmount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = (
    files: FileList | File[],
    bucket: "product" | "brand",
  ) => {
    const images = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (images.some((file) => file.size > MAX_BYTES)) {
      toast.error(messages.errors.assetTooLarge);
    }
    const nextFiles = filterImageFiles(images);
    if (nextFiles.length === 0) return;
    const used = products.length + brands.length;
    const room = Math.max(0, MAX_ASSETS - 1 - used);
    if (room === 0) {
      toast.message(t("tooManyFiles", { max: MAX_ASSETS - 1 }));
      return;
    }
    const rows: LocalUpload[] = nextFiles.slice(0, room).map((file) => ({
      localId: `file-${crypto.randomUUID()}`,
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      file,
    }));
    if (bucket === "product") setProducts((prev) => [...prev, ...rows]);
    else setBrands((prev) => [...prev, ...rows]);
  };

  const removeUpload = (bucket: "product" | "brand", localId: string) => {
    const setter = bucket === "product" ? setProducts : setBrands;
    setter((prev) => {
      const row = prev.find((itemRow) => itemRow.localId === localId);
      if (row?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(row.previewUrl);
      }
      return prev.filter((itemRow) => itemRow.localId !== localId);
    });
  };

  const uploadOne = async (row: LocalUpload) => {
    const dataUrl = await fileToDataUrl(row.file);
    const result = await createMediaAsset({
      name: row.name,
      dataUrl,
      mimeType: row.file.type.startsWith("image/") ? row.file.type : undefined,
      bytes: row.file.size,
    });
    if (result.success === false) {
      throw new Error(result.error);
    }
    return result.asset.id;
  };

  const startMaking = async (skipQuestions = false) => {
    if (!item || busy) return;
    const topicBrief = skipQuestions
      ? brief.trim() || item.title.trim()
      : brief.trim();
    if (topicBrief.length < 2) {
      toast.error(tErrors("topicRequired"));
      return;
    }

    setBusy(true);
    try {
      const assetIds: string[] = [];
      const currentSlide = slides[slideIndex];
      const copied = await copyPublicWorkAsReference(
        currentSlide
          ? { kind: currentSlide.kind, id: currentSlide.id }
          : { kind: item.kind, id: item.id },
      );
      if (copied.success && copied.assetId) {
        assetIds.push(copied.assetId);
      }

      for (const row of [...products, ...brands]) {
        if (assetIds.length >= MAX_ASSETS) break;
        assetIds.push(await uploadOne(row));
      }

      const author = item.authorName?.trim();
      const topic = [
        t("topicInspired", {
          title: item.title,
          kind: kindLabel(item.kind),
          author: author || t("unknownAuthor"),
        }),
        t("topicBrief", { brief: topicBrief }),
        t("topicGoal", { goal: t(`goal.${goal}`) }),
        details.trim() ? t("topicDetails", { details: details.trim() }) : "",
        products.length > 0 ? t("topicProducts") : "",
        brands.length > 0 ? t("topicBrand") : "",
      ]
        .filter(Boolean)
        .join(" ")
        .slice(0, 2000);

      const title = topicBrief.slice(0, 120);
      const result = await startGenerateCanvas({
        topic,
        title,
        language,
        slidesCount,
        isPublic: false,
      });
      if (!result.success) {
        toast.error(tErrors("generateCarousel"));
        return;
      }

      if (assetIds.length > 0) {
        stashPendingAssetIds(result.id, assetIds);
      }

      const brandState = useInfinityStore.getState();
      const questions = [
        clipAnswer(`reference=${item.title}`),
        clipAnswer(`kind=${item.kind}`),
        clipAnswer(`goal=${goal}`),
        details.trim() ? clipAnswer(details) : "",
      ].filter(Boolean);

      stashStudioIntent({
        type: "generate",
        canvasId: result.id,
        topic,
        title: result.title,
        slidesCount,
        styleName: null,
        language,
        brand: brandState.brandKitName,
        brandKitId: brandState.brandKitId,
        questions,
        flow: "chat",
        thinking: !skipQuestions,
        skipQuestions,
      });
      useInfinityStore.getState().setCanvasRevealed(false);
      useInfinityStore.getState().setGenerating(false);
      onOpenChange(false);
      router.push(studioEditorPath(result.id));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : tErrors("generateCarousel"),
      );
    } finally {
      setBusy(false);
    }
  };

  const goSlide = useCallback(
    (delta: number) => {
      if (slides.length < 2) return;
      setSlideIndex(
        (current) => (current + delta + slides.length) % slides.length,
      );
    },
    [slides.length],
  );

  const go = useCallback(
    (delta: number) => {
      if (slides.length > 1) {
        goSlide(delta);
        return;
      }
      if (index < 0 || items.length === 0) return;
      const next = items[(index + delta + items.length) % items.length];
      if (next) onSelect(next);
    },
    [goSlide, index, items, onSelect, slides.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, open]);

  const previewSrc = slides[slideIndex]?.previewSrc ?? item?.previewSrc ?? "";
  const previewWidth = slides[slideIndex]?.width ?? item?.width ?? null;
  const previewHeight = slides[slideIndex]?.height ?? item?.height ?? null;

  const toggleFavorite = () => {
    if (!item) return;
    setFavorite(togglePublicWorkFavorite(publicWorkKey(item)));
  };

  const shareWork = async () => {
    if (!item) return;
    const url = `${window.location.origin}${publicWorkSharePath(item.kind, item.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("shareCopied"));
    } catch {
      toast.error(tErrors("generic"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex h-[min(880px,calc(100dvh-1.25rem))] w-full max-w-[min(1120px,calc(100%-1.25rem))] flex-col gap-0 overflow-hidden p-0",
          "sm:max-w-[min(1120px,calc(100%-1.25rem))]",
        )}
      >
        <DialogTitle className="sr-only">
          {item?.title ?? t("title")}
        </DialogTitle>
        <DialogDescription className="sr-only">{t("subtitle")}</DialogDescription>

        {item ? (
          <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
            <button
              type="button"
              aria-label={t("close")}
              onClick={() => onOpenChange(false)}
              className="absolute top-3 right-3 z-20 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            >
              <X className="size-5 stroke-[1.5]" />
            </button>
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-5 sm:px-6 sm:pt-5">
              <div className="pr-12">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 text-[20px] font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h2>
                  <div className="flex shrink-0 items-center gap-1">
                    <HeaderAction
                      label={t("info")}
                      pressed={panel === "info"}
                      onClick={() =>
                        setPanel((current) => (current === "info" ? null : "info"))
                      }
                    >
                      <Info className="size-5 stroke-[1.5]" />
                    </HeaderAction>
                    <HeaderAction
                      label={favorite ? t("favoriteOn") : t("favorite")}
                      pressed={favorite}
                      onClick={toggleFavorite}
                    >
                      <Bookmark
                        className="size-5 stroke-[1.5]"
                        active={favorite}
                      />
                    </HeaderAction>
                    <HeaderAction label={t("share")} onClick={() => void shareWork()}>
                      <ShareNodes className="size-5 stroke-[1.5]" />
                    </HeaderAction>
                  </div>
                </div>
                <div className="mt-2 flex min-w-0 items-center gap-2">
                  <StudioAvatar
                    src={item.authorImage}
                    name={item.authorName}
                    className="size-6 text-[11px] font-normal"
                  />
                  <p className="truncate text-[13px] font-normal text-foreground">
                    {item.authorName?.trim() || t("unknownAuthor")}
                  </p>
                </div>
                <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
                  {t(`about.${item.kind}`)}
                </p>
                <p className="mt-2 text-[12px] font-normal text-muted-foreground">
                  {kindLabel(item.kind)}
                  {" · "}
                  {t("metaTemplates", { count: related.length + 1 })}
                  {" · "}
                  {formatLibraryDate(item.createdAt, locale)}
                </p>

                {panel === "info" ? (
                  <dl className="mt-3 grid max-w-xl grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-md bg-muted/40 px-3 py-2.5 text-[13px]">
                    <dt className="font-normal text-muted-foreground">{t("infoKind")}</dt>
                    <dd className="font-normal text-foreground">{kindLabel(item.kind)}</dd>
                    <dt className="font-normal text-muted-foreground">{t("infoAuthor")}</dt>
                    <dd className="truncate font-normal text-foreground">
                      {item.authorName?.trim() || t("unknownAuthor")}
                    </dd>
                    {previewWidth && previewHeight ? (
                      <>
                        <dt className="font-normal text-muted-foreground">{t("infoSize")}</dt>
                        <dd className="font-normal text-foreground">
                          {previewWidth} × {previewHeight}
                        </dd>
                      </>
                    ) : null}
                    <dt className="font-normal text-muted-foreground">{t("infoPublished")}</dt>
                    <dd className="font-normal text-foreground">
                      {formatLibraryDate(item.createdAt, locale)}
                    </dd>
                    <dt className="font-normal text-muted-foreground">{t("infoTemplates")}</dt>
                    <dd className="font-normal text-foreground">{related.length + 1}</dd>
                  </dl>
                ) : null}
              </div>

              <div className="relative mt-5 overflow-hidden rounded-xl bg-muted/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewSrc}
                  alt=""
                  className="mx-auto max-h-[min(52vh,520px)] w-full object-contain"
                />
                {slides.length > 1 ? (
                  <>
                    <button
                      type="button"
                      aria-label={t("previousSlide")}
                      onClick={() => goSlide(-1)}
                      className="absolute top-1/2 left-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/90 text-foreground transition-colors hover:bg-background"
                    >
                      <ChevronLeft className="size-5 stroke-[1.5]" />
                    </button>
                    <button
                      type="button"
                      aria-label={t("nextSlide")}
                      onClick={() => goSlide(1)}
                      className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/90 text-foreground transition-colors hover:bg-background"
                    >
                      <ChevronRight className="size-5 stroke-[1.5]" />
                    </button>
                    <p className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-background/90 px-2 py-0.5 text-[12px] font-normal text-muted-foreground">
                      {t("slideOf", {
                        current: slideIndex + 1,
                        total: slides.length,
                      })}
                    </p>
                  </>
                ) : null}
              </div>
              {slides.length > 1 ? (
                <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                  {slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={slide.title}
                      aria-pressed={index === slideIndex}
                      onClick={() => setSlideIndex(index)}
                      className={cn(
                        "size-12 shrink-0 overflow-hidden rounded-md bg-muted/50",
                        index === slideIndex
                          ? "bg-muted/80"
                          : "hover:bg-muted/70",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.previewSrc}
                        alt=""
                        className="size-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <aside className="flex min-h-0 w-full shrink-0 flex-col border-t border-border/50 md:w-[22.5rem] md:border-t-0 md:border-l">
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-4 sm:px-5">
                <h3 className="pr-8 text-[16px] font-semibold tracking-tight text-foreground">
                  {t("startCreating")}
                </h3>

                <p className="mt-4 text-[12px] font-normal text-muted-foreground">
                  {t("selectedTemplate")}
                </p>
                <div className="mt-1.5 flex items-center gap-2.5 rounded-md bg-muted/40 px-2.5 py-2">
                  <div className="size-10 shrink-0 overflow-hidden rounded-md bg-muted/60">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewSrc}
                      alt=""
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-normal text-foreground">
                      {item.title}
                    </p>
                    <p className="truncate text-[12px] font-normal text-muted-foreground">
                      {t("selectOnLeft")}
                    </p>
                  </div>
                </div>

                <label className="mt-4 block text-[13px] font-normal text-foreground">
                  {t("briefLabel")}
                  <span className="text-destructive"> *</span>
                </label>
                <Textarea
                  value={brief}
                  onChange={(event) => setBrief(event.target.value)}
                  placeholder={t("briefPlaceholder")}
                  className="mt-1.5 min-h-20 rounded-md border-none bg-muted/40 px-3.5 py-2.5 text-[13px] shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/20"
                />

                <p className="mt-4 text-[13px] font-normal text-foreground">
                  {t("goalLabel")}
                </p>
                <div className="mt-1.5 flex flex-col gap-1">
                  {GOALS.map((id, goalIndex) => {
                    const selected = goal === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setGoal(id)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] font-normal transition-colors",
                          selected
                            ? "bg-muted/70 text-foreground"
                            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                        )}
                      >
                        <span className="w-4 text-[12px] text-muted-foreground">
                          {String.fromCharCode(65 + goalIndex)}
                        </span>
                        {t(`goal.${id}`)}
                      </button>
                    );
                  })}
                </div>

                <label className="mt-4 block text-[13px] font-normal text-foreground">
                  {t("detailsLabel")}
                </label>
                <Textarea
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  placeholder={t("detailsPlaceholder")}
                  className="mt-1.5 min-h-16 rounded-md border-none bg-muted/40 px-3.5 py-2.5 text-[13px] shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/20"
                />

                <p className="mt-4 text-[13px] font-normal text-foreground">
                  {t("slidesLabel")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {SLIDE_COUNTS.map((count) => {
                    const selected = slidesCount === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSlidesCount(count)}
                        className={cn(
                          "rounded-md px-3 py-1.5 text-[13px] font-normal transition-colors",
                          selected
                            ? "bg-muted/70 text-foreground"
                            : "bg-muted/40 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        )}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>

                <UploadBucket
                  label={t("productUpload")}
                  hint={t("uploadHint")}
                  items={products}
                  inputRef={productInputRef}
                  onPick={(files) => addFiles(files, "product")}
                  onRemove={(id) => removeUpload("product", id)}
                />
                <UploadBucket
                  label={t("brandUpload")}
                  hint={t("uploadHint")}
                  items={brands}
                  inputRef={brandInputRef}
                  onPick={(files) => addFiles(files, "brand")}
                  onRemove={(id) => removeUpload("brand", id)}
                />
              </div>

              <div className="flex shrink-0 flex-col gap-2 px-4 pb-4 sm:px-5">
                <Button
                  type="button"
                  className="w-full"
                  disabled={busy}
                  onClick={() => void startMaking(true)}
                >
                  {t("makeByPublic")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  disabled={busy || brief.trim().length < 2}
                  onClick={() => void startMaking()}
                >
                  {busy ? (
                    <>
                      <Loader2 className="size-5 animate-spin stroke-[1.5]" />
                      {t("starting")}
                    </>
                  ) : (
                    t("startMaking")
                  )}
                </Button>
              </div>
            </aside>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function HeaderAction({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md transition-colors",
        pressed
          ? "bg-muted/70 text-foreground"
          : "bg-muted/40 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function UploadBucket({
  label,
  hint,
  items,
  inputRef,
  onPick,
  onRemove,
}: {
  label: string;
  hint: string;
  items: LocalUpload[];
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (files: FileList | File[]) => void;
  onRemove: (localId: string) => void;
}) {
  return (
    <div className="mt-4">
      <p className="text-[13px] font-normal text-foreground">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_IMAGES}
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.target.files) onPick(event.target.files);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.files.length > 0) {
            onPick(event.dataTransfer.files);
          }
        }}
        className="mt-1.5 flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl bg-muted/40 px-3 py-4 text-center transition-colors hover:bg-muted/60"
      >
        <Plus className="size-5 stroke-[1.5] text-muted-foreground" />
        <span className="text-[13px] font-normal text-muted-foreground">
          {hint}
        </span>
      </button>
      {items.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {items.map((row) => (
            <div
              key={row.localId}
              className="relative size-12 overflow-hidden rounded-md bg-muted/50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={row.previewUrl}
                alt=""
                className="size-full object-cover"
              />
              <button
                type="button"
                aria-label={row.name}
                onClick={() => onRemove(row.localId)}
                className="absolute top-0.5 right-0.5 inline-flex size-5 items-center justify-center rounded-md bg-background/80 text-foreground"
              >
                <X className="size-3 stroke-[1.5]" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

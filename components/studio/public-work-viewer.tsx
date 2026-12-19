"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { createMediaAsset } from "@/actions/assets";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import {
  copyPublicWorkAsReference,
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { XIcon as X } from "@/components/icons/x";
import { publicWorkKey } from "@/components/studio/public-works-masonry";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { studioEditorPath } from "@/lib/keys";
import { usePublicCanvasSlidesQuery } from "@/lib/studio/query-hooks";
import { messages } from "@/lib/messages";
import {
  fileToDataUrl,
  filterImageFiles,
  MAX_ASSETS,
  MAX_BYTES,
  stashPendingAssetIds,
} from "@/lib/studio/pending-assets";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import {
  isPublicWorkFavorite,
  publicWorkSharePath,
  togglePublicWorkFavorite,
} from "@/lib/studio/public-work-favorites";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

import { PublicWorkCompose } from "@/components/studio/public-work-viewer-compose";
import { PublicWorkPreview } from "@/components/studio/public-work-viewer-preview";
import {
  clipAnswer,
  SLIDE_COUNTS,
  type GoalId,
  type LocalUpload,
} from "@/components/studio/public-work-viewer-parts";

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
  const [slideIndex, setSlideIndex] = useState(0);
  const slidesCanvasId =
    item &&
    (item.kind === "canvas" || item.kind === "frame" || item.kind === "element")
      ? item.kind === "canvas"
        ? item.id
        : item.canvasId?.trim() || null
      : null;
  const slidesQuery = usePublicCanvasSlidesQuery(
    slidesCanvasId,
    open && Boolean(slidesCanvasId),
  );
  const slides = useMemo(() => {
    const rows = slidesQuery.data ?? [];
    if (!item) return [];
    const frames = rows.filter((slide) => slide.kind === "frame");
    if (item.kind === "element") {
      return rows.filter((slide) => slide.kind === "element");
    }
    return frames.length > 0 ? frames : rows;
  }, [item, slidesQuery.data]);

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
    if (item.kind === "frame" || item.kind === "element") {
      const index = slides.findIndex((slide) => slide.id === item.id);
      setSlideIndex(index >= 0 ? index : 0);
      return;
    }
    setSlideIndex(0);
  }, [open, item, slides]);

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
            <PublicWorkPreview
              item={item}
              relatedCount={related.length}
              panel={panel}
              setPanel={setPanel}
              favorite={favorite}
              toggleFavorite={toggleFavorite}
              shareWork={() => void shareWork()}
              kindLabel={kindLabel}
              previewSrc={previewSrc}
              previewWidth={previewWidth}
              previewHeight={previewHeight}
              slides={slides}
              slideIndex={slideIndex}
              setSlideIndex={setSlideIndex}
              goSlide={goSlide}
            />

            <PublicWorkCompose
              title={item.title}
              previewSrc={previewSrc}
              brief={brief}
              setBrief={setBrief}
              details={details}
              setDetails={setDetails}
              goal={goal}
              setGoal={setGoal}
              slidesCount={slidesCount}
              setSlidesCount={setSlidesCount}
              products={products}
              brands={brands}
              productInputRef={productInputRef}
              brandInputRef={brandInputRef}
              addFiles={addFiles}
              removeUpload={removeUpload}
              busy={busy}
              startMaking={(skip) => void startMaking(skip)}
            />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

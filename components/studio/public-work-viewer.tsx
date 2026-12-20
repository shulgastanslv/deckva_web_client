"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { createMediaAsset } from "@/actions/assets";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import {
  getPublicFeedItem,
  savePublicWorkToLibrary,
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { publicWorkStyleId } from "@/lib/studio/public-work-style";
import { XIcon as X } from "@/components/icons/x";
import { publicWorkKey } from "@/components/studio/public-works-masonry";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  isPublicWorkFavorite,
  togglePublicWorkFavorite,
} from "@/lib/studio/public-work-favorites";
import { useInvalidateStudioQueries } from "@/lib/studio/query-hooks";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

import { PublicWorkCompose } from "@/components/studio/public-work-viewer-compose";
import { PublicWorkOwner } from "@/components/studio/public-work-viewer-owner";
import { PublicWorkLightbox } from "@/components/studio/public-work-viewer-lightbox";
import { PublicWorkPreview } from "@/components/studio/public-work-viewer-preview";
import { ShareWorkDialog } from "@/components/studio/share-work-dialog";
import {
  clipAnswer,
  SLIDE_COUNTS,
  type AssetNeedId,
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
  const { data: session } = useSession();
  const locale = useLocale();
  const t = useTranslations("studio.workViewer");
  const tHome = useTranslations("studio.home");
  const tErrors = useTranslations("errors");
  const invalidate = useInvalidateStudioQueries();
  const productInputRef = useRef<HTMLInputElement>(null);
  const referenceInputRef = useRef<HTMLInputElement>(null);

  const [brief, setBrief] = useState("");
  const [details, setDetails] = useState("");
  const [assets, setAssets] = useState<AssetNeedId[]>(["carousel"]);
  const [slidesCount, setSlidesCount] = useState<(typeof SLIDE_COUNTS)[number]>(6);
  const [products, setProducts] = useState<LocalUpload[]>([]);
  const [references, setReferences] = useState<LocalUpload[]>([]);
  const [busy, setBusy] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [savingLibrary, setSavingLibrary] = useState(false);
  const [ownerCompose, setOwnerCompose] = useState(false);
  const owned =
    Boolean(item) &&
    (item?.ownedByViewer === true || session?.user?.id === item?.authorId);
  const slides = useMemo(() => {
    if (!item) return [];
    const srcs =
      item.itemPreviewSrcs?.length > 0
        ? item.itemPreviewSrcs
        : [item.previewSrc];
    return srcs.map((previewSrc, index) => ({
      id: `${item.id}:${index}`,
      kind: item.kind,
      title: `${item.title} ${index + 1}`,
      previewSrc,
      width: item.width,
      height: item.height,
    }));
  }, [item]);

  const language = locale === "en" || locale === "be" ? locale : "ru";
  const kindLabel = (kind: PublicFeedKind) => tHome(`feedKind.${kind}`);

  const templates = useMemo(() => {
    if (!item) return [];
    const sameAuthor = items.filter(
      (row) =>
        publicWorkKey(row) !== publicWorkKey(item) &&
        row.authorId === item.authorId,
    );
    const sameKind = items.filter(
      (row) =>
        publicWorkKey(row) !== publicWorkKey(item) &&
        row.authorId !== item.authorId &&
        row.kind === item.kind,
    );
    return [...sameAuthor, ...sameKind].slice(0, 7);
  }, [item, items]);

  const revokeUploads = (rows: LocalUpload[]) => {
    for (const row of rows) {
      if (row.previewUrl.startsWith("blob:")) URL.revokeObjectURL(row.previewUrl);
    }
  };

  useEffect(() => {
    if (!open) return;
    setBrief("");
    setDetails("");
    setAssets(["carousel"]);
    setSlidesCount(6);
    setBusy(false);
    setFavorite(item ? isPublicWorkFavorite(publicWorkKey(item)) : false);
    setSlideIndex(0);
    setLightboxOpen(false);
    setSavingLibrary(false);
    setOwnerCompose(false);
    setProducts((prev) => {
      revokeUploads(prev);
      return [];
    });
    setReferences((prev) => {
      revokeUploads(prev);
      return [];
    });
  }, [open, item]);

  useEffect(() => {
    if (!open) return;
    setSlideIndex(0);
    setLightboxOpen(false);
  }, [open, item?.id]);

  useEffect(() => {
    if (!open || !item || !owned) return;
    let cancelled = false;
    void getPublicFeedItem({ kind: item.kind, id: item.id }).then((result) => {
      if (cancelled || result.success === false) return;
      onSelect(result.item);
    });
    return () => {
      cancelled = true;
    };
    // Refresh owner slides once per opened work.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id, item?.kind, owned]);

  useEffect(() => {
    return () => {
      revokeUploads(products);
      revokeUploads(references);
    };
    // Revoke only on unmount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = (
    files: FileList | File[],
    bucket: "product" | "reference",
  ) => {
    const images = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (images.some((file) => file.size > MAX_BYTES)) {
      toast.error(messages.errors.assetTooLarge);
    }
    const nextFiles = filterImageFiles(images);
    if (nextFiles.length === 0) return;
    const used = products.length + references.length;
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
    else setReferences((prev) => [...prev, ...rows]);
  };

  const removeUpload = (bucket: "product" | "reference", localId: string) => {
    const setter = bucket === "product" ? setProducts : setReferences;
    setter((prev) => {
      const row = prev.find((itemRow) => itemRow.localId === localId);
      if (row?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(row.previewUrl);
      }
      return prev.filter((itemRow) => itemRow.localId !== localId);
    });
  };

  const uploadOne = async (
    row: LocalUpload,
    tags?: string[],
  ) => {
    const dataUrl = await fileToDataUrl(row.file);
    const result = await createMediaAsset({
      name: row.name,
      dataUrl,
      mimeType: row.file.type.startsWith("image/") ? row.file.type : undefined,
      bytes: row.file.size,
      tags,
    });
    if (result.success === false) {
      throw new Error(result.error);
    }
    return result.asset.id;
  };

  const startMaking = async () => {
    if (!item || busy) return;
    const topicBrief = brief.trim();
    if (topicBrief.length < 2) {
      toast.error(tErrors("topicRequired"));
      return;
    }
    if (assets.length === 0) {
      toast.error(t("assetsRequired"));
      return;
    }

    setBusy(true);
    try {
      const assetIds: string[] = [];
      const source = await getPublicFeedItem({
        kind: item.kind,
        id: item.id,
      });
      const styleName = source.success
        ? publicWorkStyleId(source.item.style, source.item.details)
        : null;

      for (const row of products) {
        if (assetIds.length >= MAX_ASSETS) break;
        assetIds.push(await uploadOne(row));
      }
      for (const row of references) {
        if (assetIds.length >= MAX_ASSETS) break;
        assetIds.push(await uploadOne(row, ["reference"]));
      }

      const author = item.authorName?.trim();
      const topic = [
        t("topicInspired", {
          title: item.title,
          kind: kindLabel(item.kind),
          author: author || t("unknownAuthor"),
        }),
        t("topicBrief", { brief: topicBrief }),
        t("topicAssets", {
          assets: assets.map((id) => t(`assetNeed.${id}`)).join(", "),
        }),
        details.trim() ? t("topicDetails", { details: details.trim() }) : "",
        products.length > 0 ? t("topicProducts") : "",
        references.length > 0 ? t("topicReferences") : "",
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
        clipAnswer(`assets=${assets.join(",")}`),
        details.trim() ? clipAnswer(details) : "",
      ].filter(Boolean);

      stashStudioIntent({
        type: "generate",
        canvasId: result.id,
        topic,
        title: result.title,
        slidesCount,
        styleName,
        publicWorkId: item.id,
        language,
        brand: brandState.brandKitName,
        brandKitId: brandState.brandKitId,
        questions,
        flow: "chat",
        thinking: true,
        skipQuestions: false,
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

  useEffect(() => {
    if (!open || shareOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (lightboxOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setLightboxOpen(false);
        }
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goSlide(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goSlide(1);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [goSlide, lightboxOpen, open, shareOpen]);

  const previewSrc = slides[slideIndex]?.previewSrc ?? item?.previewSrc ?? "";

  const toggleFavorite = () => {
    if (!item) return;
    setFavorite(togglePublicWorkFavorite(publicWorkKey(item)));
  };

  const saveToLibrary = async () => {
    if (!item || savingLibrary) return;
    setSavingLibrary(true);
    try {
      const result = await savePublicWorkToLibrary({
        kind: item.kind,
        id: item.id,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      invalidate.assets();
      toast.success(
        result.saved > 1
          ? t("savedToLibraryMany", { count: result.saved })
          : t("savedToLibrary"),
      );
    } catch {
      toast.error(t("saveToLibraryFailed"));
    } finally {
      setSavingLibrary(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onPointerDownOutside={(event) => {
          if (lightboxOpen || shareOpen) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (lightboxOpen || shareOpen) event.preventDefault();
        }}
        onFocusOutside={(event) => {
          if (lightboxOpen || shareOpen) event.preventDefault();
        }}
        onEscapeKeyDown={(event) => {
          if (!lightboxOpen) return;
          event.preventDefault();
          setLightboxOpen(false);
        }}
        className={cn(
          "flex h-[min(900px,calc(100dvh-1.25rem))] w-full max-w-[min(1180px,calc(100%-1.25rem))] flex-col gap-0 overflow-hidden p-0",
          "sm:max-w-[min(1180px,calc(100%-1.25rem))]",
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
              templates={templates}
              favorite={favorite}
              toggleFavorite={toggleFavorite}
              shareWork={() => setShareOpen(true)}
              saveToLibrary={() => void saveToLibrary()}
              savingLibrary={savingLibrary}
              kindLabel={kindLabel}
              onSelectWork={onSelect}
              slideIndex={slideIndex}
              onSlideIndex={setSlideIndex}
              onMaximize={() => setLightboxOpen(true)}
              owned={owned}
              onUpdated={onSelect}
            />

            {owned && !ownerCompose ? (
              <PublicWorkOwner
                item={item}
                onUpdated={onSelect}
                onUnpublished={() => onOpenChange(false)}
                onOpenEditor={() => {
                  if (!item.canvasId) return;
                  onOpenChange(false);
                  router.push(studioEditorPath(item.canvasId));
                }}
                onMakeVersion={() => setOwnerCompose(true)}
              />
            ) : (
              <PublicWorkCompose
                title={item.title}
                previewSrc={previewSrc}
                brief={brief}
                setBrief={setBrief}
                details={details}
                setDetails={setDetails}
                assets={assets}
                setAssets={setAssets}
                slidesCount={slidesCount}
                setSlidesCount={setSlidesCount}
                products={products}
                references={references}
                productInputRef={productInputRef}
                referenceInputRef={referenceInputRef}
                addFiles={addFiles}
                removeUpload={removeUpload}
                busy={busy}
                startMaking={() => void startMaking()}
              />
            )}
          </div>
        ) : null}
      </DialogContent>

      {open && item && shareOpen && (
        <ShareWorkDialog
          target={{ source: "work", id: item.id }}
          onClose={() => setShareOpen(false)}
        />
      )}
      {item ? (
        <PublicWorkLightbox
          item={item}
          open={lightboxOpen}
          slideIndex={slideIndex}
          onSlideIndex={setSlideIndex}
          onClose={() => setLightboxOpen(false)}
        />
      ) : null}
    </Dialog>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import type { PublicFeedItem, PublicFeedKind } from "@/actions/public-feed";
import { BookmarkIcon as Bookmark } from "@/components/icons/bookmark";
import { LibraryIcon as Library } from "@/components/icons/library";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { ExpandIcon as Expand } from "@/components/icons/expand";
import { ShareNodesIcon as ShareNodes } from "@/components/icons/share-nodes";
import { PublicWorkMedia } from "@/components/studio/public-work-media";
import { publicWorkKey } from "@/components/studio/public-works-masonry";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";

import { PublicWorkSlideManager } from "@/components/studio/public-work-viewer-slides";
import { HeaderAction } from "@/components/studio/public-work-viewer-parts";

type Slide = {
  id: string;
  title: string;
  previewSrc: string;
  mediaSrc?: string;
};

const FAN = [
  { rotate: -11, x: -16, y: 8, z: 1 },
  { rotate: 9, x: 14, y: 4, z: 2 },
  { rotate: -2, x: 0, y: 0, z: 3 },
] as const;

function workSlides(work: PublicFeedItem): Slide[] {
  const srcs =
    work.itemPreviewSrcs?.length > 0 ? work.itemPreviewSrcs : [work.previewSrc];
  return srcs.map((previewSrc, index) => ({
    id: `${work.id}:${index}`,
    title: `${work.title} ${index + 1}`,
    previewSrc,
    mediaSrc: work.itemMediaSrcs?.[index] ?? (index === 0 ? work.mediaSrc : undefined),
  }));
}

function workRatio(work: PublicFeedItem) {
  if (work.width && work.height && work.width > 2 && work.height > 2) {
    return work.width / work.height;
  }
  if (work.kind === "asset") return 1;
  if (work.kind === "canvas" || work.kind === "frame") return 3 / 4;
  if (work.kind === "video") return 9 / 16;
  return 4 / 5;
}

function FittedPreview({
  src,
  mediaSrc,
  ratio,
  playback = "still",
  onRatio,
}: {
  src: string;
  mediaSrc?: string;
  ratio: number;
  playback?: "still" | "tile" | "viewer";
  onRatio?: (width: number, height: number) => void;
}) {
  return (
    <div
      className="overflow-hidden rounded-md"
      style={{
        aspectRatio: String(ratio),
        width: `min(100cqw, calc(100cqh * ${ratio}))`,
        height: "auto",
      }}
    >
      <PublicWorkMedia
        src={src}
        mediaSrc={mediaSrc}
        playback={playback}
        objectFit="contain"
        className="size-full rounded-md bg-transparent"
        imgClassName="absolute inset-0"
        onRatio={onRatio}
      />
    </div>
  );
}

function RelatedCard({
  work,
  expanded,
  onSelect,
  onToggleExpand,
  selectLabel,
  expandLabel,
  collapseLabel,
}: {
  work: PublicFeedItem;
  expanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  selectLabel: string;
  expandLabel: string;
  collapseLabel: string;
}) {
  const slides = workSlides(work);
  const many = slides.length > 1;
  const fan = slides.slice(0, 3);
  const [measuredRatio, setMeasuredRatio] = useState<number | null>(null);
  const ratio = measuredRatio ?? workRatio(work);
  const rememberRatio = (width: number, height: number) => {
    if (width > 0 && height > 0) setMeasuredRatio(width / height);
  };

  return (
    <div className="min-w-0">
      <div className="group relative overflow-hidden rounded-xl bg-muted/50">
        {expanded && many ? (
          <div className="relative p-3 pt-10">
            <div className="grid grid-cols-2 gap-2">
              {slides.map((slide) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={onSelect}
                  className="flex items-center justify-center overflow-hidden rounded-md bg-muted/40 p-1.5"
                >
                  <div className="w-full" style={{ aspectRatio: String(ratio) }}>
                    <PublicWorkMedia
                      src={slide.previewSrc}
                      mediaSrc={slide.mediaSrc}
                      playback={slide.mediaSrc ? "tile" : "still"}
                      objectFit="contain"
                      className="size-full rounded-md bg-transparent"
                      imgClassName="absolute inset-0"
                      onRatio={rememberRatio}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSelect}
            className="relative flex h-[13.5rem] w-full items-center justify-center p-3 [container-type:size]"
          >
            {many ? (
              fan.map((slide, index) => {
                const pose = FAN[index] ?? FAN[2];
                return (
                  <span
                    key={slide.id}
                    className="absolute top-1/2 left-1/2 flex h-[78%] w-[58%] items-center justify-center [container-type:size]"
                    style={{
                      zIndex: pose.z,
                      transform: `translate(calc(-50% + ${pose.x}px), calc(-50% + ${pose.y}px)) rotate(${pose.rotate}deg)`,
                    }}
                  >
                    <FittedPreview
                      src={slide.previewSrc}
                      mediaSrc={slide.mediaSrc}
                      playback={slide.mediaSrc ? "tile" : "still"}
                      ratio={ratio}
                      onRatio={index === 0 ? rememberRatio : undefined}
                    />
                  </span>
                );
              })
            ) : (
              <FittedPreview
                src={work.previewSrc}
                mediaSrc={work.mediaSrc ?? work.itemMediaSrcs?.[0]}
                playback={work.kind === "video" ? "tile" : "still"}
                ratio={ratio}
                onRatio={rememberRatio}
              />
            )}
          </button>
        )}

        {many ? (
          <button
            type="button"
            aria-label={expanded ? collapseLabel : expandLabel}
            onClick={onToggleExpand}
            className="absolute top-2 left-2 z-10 inline-flex size-7 items-center justify-center rounded-md bg-background/85 text-foreground"
          >
            <Expand className="size-3.5 stroke-[1.5]" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={onSelect}
          className="absolute top-2 right-2 z-10 hidden rounded-md bg-background px-2.5 py-1 text-[12px] font-normal text-foreground group-hover:inline-flex"
        >
          {selectLabel}
        </button>
      </div>
      <p className="mt-2 truncate text-[13px] font-normal text-foreground">
        {work.title}
      </p>
    </div>
  );
}

export function PublicWorkPreview({
  item,
  templates,
  favorite,
  toggleFavorite,
  shareWork,
  saveToLibrary,
  savingLibrary,
  kindLabel,
  onSelectWork,
  slideIndex,
  onSlideIndex,
  onMaximize,
  owned,
  onUpdated,
}: {
  item: PublicFeedItem;
  templates: PublicFeedItem[];
  favorite: boolean;
  toggleFavorite: () => void;
  shareWork: () => void;
  saveToLibrary: () => void;
  savingLibrary?: boolean;
  kindLabel: (kind: PublicFeedKind) => string;
  onSelectWork: (item: PublicFeedItem) => void;
  slideIndex: number;
  onSlideIndex: (index: number) => void;
  onMaximize: () => void;
  owned?: boolean;
  onUpdated?: (item: PublicFeedItem) => void;
}) {
  const t = useTranslations("studio.workViewer");
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const slides = useMemo(() => workSlides(item), [item]);
  const current = slides[Math.min(slideIndex, Math.max(slides.length - 1, 0))];
  const related = useMemo(() => {
    const currentKey = publicWorkKey(item);
    const seen = new Set<string>([currentKey]);
    const list: PublicFeedItem[] = [];
    for (const row of templates) {
      const key = publicWorkKey(row);
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(row);
    }
    return list;
  }, [item, templates]);

  const goSlide = (delta: number) => {
    if (slides.length < 2) return;
    onSlideIndex((slideIndex + delta + slides.length) % slides.length);
  };

  return (
    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-6 sm:px-6 sm:pt-6">
      <div className="pr-10">
        <h2 className="min-w-0 text-[20px] font-semibold tracking-tight text-foreground">
          {item.title}
        </h2>
        <div className="mt-3 flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <StudioAvatar
              src={item.authorImage}
              name={item.authorName}
              className="size-7 text-[11px] font-normal"
            />
            <p className="truncate text-[13px] font-normal text-foreground">
              {item.authorName?.trim() || t("unknownAuthor")}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <HeaderAction label={t("share")} onClick={() => void shareWork()}>
              <ShareNodes className="size-5 stroke-[1.5]" />
            </HeaderAction>
            <HeaderAction
              label={t("saveToLibrary")}
              disabled={savingLibrary}
              onClick={saveToLibrary}
            >
              <Library className="size-5 stroke-[1.5]" />
            </HeaderAction>
            <HeaderAction
              label={favorite ? t("favoriteOn") : t("favorite")}
              pressed={favorite}
              onClick={toggleFavorite}
            >
              <Bookmark className="size-5 stroke-[1.5]" active={favorite} />
            </HeaderAction>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          {item.description?.trim() || t(`about.${item.kind}`)}
        </p>
        <p className="mt-2 text-[12px] font-normal text-muted-foreground">
          {kindLabel(item.kind)}
        </p>
      </div>

      <div className="relative mt-4 flex min-h-[22rem] rounded-2xl items-center justify-center bg-muted/50 px-10 py-8 sm:min-h-[28rem]">
        <button
          type="button"
          aria-label={t("maximize")}
          onClick={onMaximize}
          className="absolute top-2.5 left-2.5 z-10 inline-flex size-7 items-center justify-center rounded-md bg-background/80 text-foreground"
        >
          <Expand className="size-3.5 stroke-[1.5]" />
        </button>
        {slides.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={t("previousSlide")}
              onClick={() => goSlide(-1)}
              className="absolute top-1/2 left-2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/80 text-foreground"
            >
              <ChevronLeft className="size-5 stroke-[1.5]" />
            </button>
            <button
              type="button"
              aria-label={t("nextSlide")}
              onClick={() => goSlide(1)}
              className="absolute top-1/2 right-2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/80 text-foreground"
            >
              <ChevronRight className="size-5 stroke-[1.5]" />
            </button>
            <span className="absolute right-3 bottom-3 rounded-md bg-background/80 px-2 py-0.5 text-[12px] font-normal text-foreground">
              {t("slideOf", {
                current: slideIndex + 1,
                total: slides.length,
              })}
            </span>
          </>
        ) : null}
        {current ? (
          <PublicWorkMedia
            src={current.previewSrc}
            mediaSrc={current.mediaSrc}
            playback={current.mediaSrc ? "viewer" : "still"}
            objectFit="contain"
            className="h-[26rem] w-full max-w-[22rem] rounded-3xl bg-transparent sm:h-[30rem]"
          />
        ) : null}
      </div>

      {owned && item.layout === "carousel" && onUpdated ? (
        <PublicWorkSlideManager
          item={item}
          slideIndex={slideIndex}
          onSlideIndex={onSlideIndex}
          onUpdated={onUpdated}
        />
      ) : null}

      {related.length > 0 ? (
        <div className="mt-6">
       
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            {related.map((work) => {
              const key = publicWorkKey(work);
              return (
                <RelatedCard
                  key={key}
                  work={work}
                  expanded={expandedKeys.includes(key)}
                  onSelect={() => onSelectWork(work)}
                  onToggleExpand={() =>
                    setExpandedKeys((prev) =>
                      prev.includes(key)
                        ? prev.filter((row) => row !== key)
                        : [...prev, key],
                    )
                  }
                  selectLabel={t("select")}
                  expandLabel={t("expandTemplate")}
                  collapseLabel={t("collapseTemplate")}
                />
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

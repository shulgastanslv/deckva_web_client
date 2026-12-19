"use client";

import { useLocale, useTranslations } from "next-intl";

import type { PublicFeedItem, PublicFeedKind } from "@/actions/public-feed";
import { BookmarkIcon as Bookmark } from "@/components/icons/bookmark";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { InfoIcon as Info } from "@/components/icons/info";
import { ShareNodesIcon as ShareNodes } from "@/components/icons/share-nodes";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { formatLibraryDate } from "@/lib/studio/library-format";
import { cn } from "@/lib/utils";

import { HeaderAction } from "@/components/studio/public-work-viewer-parts";

type Slide = {
  id: string;
  kind: PublicFeedKind | string;
  title: string;
  previewSrc: string;
};

export function PublicWorkPreview({
  item,
  relatedCount,
  panel,
  setPanel,
  favorite,
  toggleFavorite,
  shareWork,
  kindLabel,
  previewSrc,
  previewWidth,
  previewHeight,
  slides,
  slideIndex,
  setSlideIndex,
  goSlide,
}: {
  item: PublicFeedItem;
  relatedCount: number;
  panel: "info" | null;
  setPanel: (updater: (current: "info" | null) => "info" | null) => void;
  favorite: boolean;
  toggleFavorite: () => void;
  shareWork: () => void;
  kindLabel: (kind: PublicFeedKind) => string;
  previewSrc: string;
  previewWidth: number | null;
  previewHeight: number | null;
  slides: Slide[];
  slideIndex: number;
  setSlideIndex: (index: number) => void;
  goSlide: (delta: number) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("studio.workViewer");

  return (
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
          {t("metaTemplates", { count: relatedCount + 1 })}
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
            <dd className="font-normal text-foreground">{relatedCount + 1}</dd>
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
  );
}

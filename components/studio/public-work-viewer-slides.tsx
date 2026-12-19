"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  addOwnPublicWorkSlides,
  deleteOwnPublicWorkSlide,
  listOwnPublicWorkSlideCandidates,
  setOwnPublicWorkSlideHidden,
  type PublicFeedItem,
} from "@/actions/public-feed";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { EyeOffIcon as EyeOff } from "@/components/icons/eye-off";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { PublicWorkImage } from "@/components/studio/public-work-image";
import { Button } from "@/components/ui/button";
import { useInvalidateStudioQueries } from "@/lib/studio/query-hooks";
import { cn } from "@/lib/utils";

type Candidate = { objectId: string; title: string; previewSrc: string };

export function PublicWorkSlideManager({
  item,
  slideIndex,
  onSlideIndex,
  onUpdated,
}: {
  item: PublicFeedItem;
  slideIndex: number;
  onSlideIndex: (index: number) => void;
  onUpdated: (item: PublicFeedItem) => void;
}) {
  const t = useTranslations("studio.workViewer");
  const invalidate = useInvalidateStudioQueries();
  const slides = item.itemPreviewSrcs.length
    ? item.itemPreviewSrcs
    : [item.previewSrc];
  const hidden = item.slideHidden ?? [];
  const currentHidden = hidden[slideIndex] === true;
  const visibleCount = slides.filter((_, index) => hidden[index] !== true).length;
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidatesReady, setCandidatesReady] = useState(false);

  useEffect(() => {
    setAdding(false);
    setCandidates([]);
    setCandidatesReady(false);
  }, [item.id]);

  const applyItem = (next: PublicFeedItem, nextIndex: number) => {
    onUpdated(next);
    const max = Math.max(0, next.itemPreviewSrcs.length - 1);
    onSlideIndex(Math.min(nextIndex, max));
    void invalidate.publicFeed();
  };

  const hideSlide = async () => {
    if (busy) return;
    if (!currentHidden && visibleCount <= 1) {
      toast.error(t("lastVisibleSlide"));
      return;
    }
    setBusy(true);
    try {
      const result = await setOwnPublicWorkSlideHidden({
        id: item.id,
        index: slideIndex,
        hidden: !currentHidden,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      applyItem(result.item, slideIndex);
      toast.success(currentHidden ? t("slideShown") : t("slideHiddenToast"));
    } finally {
      setBusy(false);
    }
  };

  const deleteSlide = async () => {
    if (busy) return;
    if (slides.length < 2 || (!currentHidden && visibleCount <= 1)) {
      toast.error(t("lastVisibleSlide"));
      return;
    }
    setBusy(true);
    try {
      const result = await deleteOwnPublicWorkSlide({
        id: item.id,
        index: slideIndex,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      applyItem(result.item, Math.max(0, slideIndex - 1));
      toast.success(t("slideDeleted"));
    } finally {
      setBusy(false);
    }
  };

  const openAdd = async () => {
    if (busy) return;
    setAdding(true);
    setCandidatesReady(false);
    const result = await listOwnPublicWorkSlideCandidates({ id: item.id });
    setCandidatesReady(true);
    if (result.success === false) {
      toast.error(result.error);
      setCandidates([]);
      return;
    }
    setCandidates(result.candidates);
  };

  const addSlide = async (objectId: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await addOwnPublicWorkSlides({
        id: item.id,
        objectIds: [objectId],
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      applyItem(result.item, result.item.itemPreviewSrcs.length - 1);
      setCandidates((prev) => prev.filter((row) => row.objectId !== objectId));
      toast.success(t("slideAdded"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {slides.map((src, index) => {
          const isHidden = hidden[index] === true;
          return (
            <button
              key={`${item.id}:${index}:${src}`}
              type="button"
              onClick={() => onSlideIndex(index)}
              className={cn(
                "relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-muted/50",
                slideIndex === index ? "bg-muted" : "hover:bg-muted/70",
                isHidden && "opacity-45",
              )}
              aria-label={t("slideOf", {
                current: index + 1,
                total: slides.length,
              })}
              aria-pressed={slideIndex === index}
            >
              <PublicWorkImage
                src={src}
                objectFit="cover"
                className="size-full rounded-md bg-transparent"
                imgClassName="absolute inset-0"
              />
              {isHidden ? (
                <span className="absolute inset-x-0 bottom-0 bg-background/85 px-0.5 py-0.5 text-center text-[10px] font-normal text-foreground">
                  {t("slideHidden")}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => void hideSlide()}
        >
          {currentHidden ? (
            <Eye className="size-5 stroke-[1.5]" />
          ) : (
            <EyeOff className="size-5 stroke-[1.5]" />
          )}
          {currentHidden ? t("showSlide") : t("hideSlide")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => void deleteSlide()}
        >
          <Trash className="size-5 stroke-[1.5]" />
          {t("deleteSlide")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => void openAdd()}
        >
          <Plus className="size-5 stroke-[1.5]" />
          {t("addSlide")}
        </Button>
      </div>

      {adding ? (
        <div className="mt-3">
          {!candidatesReady ? (
            <p className="text-[13px] text-muted-foreground">{t("slidesLoading")}</p>
          ) : candidates.length === 0 ? (
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {t("noSlidesToAdd")}
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {candidates.map((candidate) => (
                <button
                  key={candidate.objectId}
                  type="button"
                  disabled={busy}
                  onClick={() => void addSlide(candidate.objectId)}
                  className="overflow-hidden rounded-md bg-muted/40 p-1.5 text-left hover:bg-muted/60 disabled:opacity-50"
                >
                  <div className="aspect-[4/5] w-full">
                    <PublicWorkImage
                      src={candidate.previewSrc}
                      objectFit="contain"
                      className="size-full rounded-md bg-transparent"
                      imgClassName="absolute inset-0"
                    />
                  </div>
                  <span className="mt-1 block truncate text-[12px] font-normal text-foreground">
                    {candidate.title}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

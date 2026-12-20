"use client";

import { useEffect, useState } from "react";

import { CornerDownRightIcon as CornerDownRight } from "@/components/icons/corner-down-right";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";
import {
  publicSaveKindLabel,
  type SelectedObjectActionId,
} from "@/lib/studio/selected-object-actions";
import { LocalStorageKey } from "@/lib/keys";
import { browserLocalStorage, readStorageFlag } from "@/lib/storage/read";

const PUBLIC_SUGGEST_KEY = LocalStorageKey.publicSuggest;

function publicSuggestEnabled() {
  return readStorageFlag(browserLocalStorage(), PUBLIC_SUGGEST_KEY, true);
}

export function GenerationSelectionBar({
  label,
  preview,
  selected,
  carouselPublic,
  actions,
  disabled,
  onClear,
  onAction,
  labels,
}: {
  label: string;
  preview: string | null;
  selected: SelectedCanvasObject | null;
  carouselPublic: boolean;
  actions: { id: SelectedObjectActionId; label: string }[];
  disabled?: boolean;
  onClear: () => void;
  onAction: (id: SelectedObjectActionId) => void;
  labels: {
    selected: string;
    clearSelection: string;
    publicSuggestTitle: string;
    publicAsImage: string;
    publicAsSlide: string;
    publicAsElement: string;
    publicAsCarousel: string;
    updateCarousel: string;
    makePrivate: string;
    makeCarouselPrivate: string;
    notNow: string;
  };
}) {
  const [suggestOn, setSuggestOn] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setSuggestOn(publicSuggestEnabled());
    setDismissed(false);
  }, [selected?.id, selected?.kind]);

  const saveKind = selected ? publicSaveKindLabel(selected.kind) : "element";
  const asLabel =
    saveKind === "image"
      ? labels.publicAsImage
      : saveKind === "slide"
        ? labels.publicAsSlide
        : labels.publicAsElement;
  const showSuggest = Boolean(selected) && suggestOn && !dismissed;
  const listed = showSuggest
    ? actions.filter(
        (action) =>
          action.id !== "makePublic" &&
          action.id !== "makePrivate" &&
          action.id !== "makePublicCarousel" &&
          action.id !== "makePrivateCarousel",
      )
    : actions;

  return (
    <div className="mb-2 space-y-1.5">
      <div className="flex items-center gap-1 px-0.5">
        <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background/80 px-2.5 py-1.5 text-[12px] font-normal text-foreground">
          <span className="shrink-0 text-muted-foreground">{labels.selected}</span>
          <span className="truncate">{label}</span>
          {preview ? (
            <span className="truncate text-muted-foreground">“{preview}”</span>
          ) : null}
        </span>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 rounded-md text-muted-foreground"
          aria-label={labels.clearSelection}
          onClick={onClear}
        >
          <X className="size-3.5 stroke-[1.5]" />
        </Button>
      </div>
      {showSuggest ? (
        <div className="rounded-md bg-muted/40 px-2.5 py-2">
          <p className="text-[12px] font-normal text-muted-foreground">
            {labels.publicSuggestTitle}
          </p>
          <div className="mt-1.5 flex flex-col items-start gap-1">
            <button
              type="button"
              disabled={disabled}
              className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
              onClick={() =>
                onAction(selected?.isPublic ? "makePrivate" : "makePublic")
              }
            >
              <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
              <span className="truncate">
                {selected?.isPublic ? labels.makePrivate : asLabel}
              </span>
            </button>
            <button
              type="button"
              disabled={disabled}
              className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
              onClick={() => onAction("makePublicCarousel")}
            >
              <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
              <span className="truncate">
                {carouselPublic
                  ? labels.updateCarousel
                  : labels.publicAsCarousel}
              </span>
            </button>
            {carouselPublic ? (
              <button
                type="button"
                disabled={disabled}
                className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
                onClick={() => onAction("makePrivateCarousel")}
              >
                <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
                <span className="truncate">{labels.makeCarouselPrivate}</span>
              </button>
            ) : null}
            <button
              type="button"
              className="px-1 py-0.5 text-[12px] font-normal text-muted-foreground hover:text-foreground"
              onClick={() => setDismissed(true)}
            >
              {labels.notNow}
            </button>
          </div>
        </div>
      ) : null}
      {listed.length > 0 ? (
        <div className="flex flex-col items-start gap-1 px-0.5">
          {listed.map((action) => (
            <button
              key={action.id}
              type="button"
              disabled={disabled}
              className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
              onClick={() => onAction(action.id)}
            >
              <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
              <span className="truncate">{action.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

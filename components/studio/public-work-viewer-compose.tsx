"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { useTranslations } from "next-intl";

import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  GOALS,
  SLIDE_COUNTS,
  UploadBucket,
  type GoalId,
  type LocalUpload,
} from "@/components/studio/public-work-viewer-parts";

export function PublicWorkCompose({
  title,
  previewSrc,
  brief,
  setBrief,
  details,
  setDetails,
  goal,
  setGoal,
  slidesCount,
  setSlidesCount,
  products,
  brands,
  productInputRef,
  brandInputRef,
  addFiles,
  removeUpload,
  busy,
  startMaking,
}: {
  title: string;
  previewSrc: string;
  brief: string;
  setBrief: Dispatch<SetStateAction<string>>;
  details: string;
  setDetails: Dispatch<SetStateAction<string>>;
  goal: GoalId;
  setGoal: Dispatch<SetStateAction<GoalId>>;
  slidesCount: (typeof SLIDE_COUNTS)[number];
  setSlidesCount: Dispatch<SetStateAction<(typeof SLIDE_COUNTS)[number]>>;
  products: LocalUpload[];
  brands: LocalUpload[];
  productInputRef: RefObject<HTMLInputElement | null>;
  brandInputRef: RefObject<HTMLInputElement | null>;
  addFiles: (files: FileList | File[], bucket: "product" | "brand") => void;
  removeUpload: (bucket: "product" | "brand", localId: string) => void;
  busy: boolean;
  startMaking: (skipQuestions?: boolean) => void;
}) {
  const t = useTranslations("studio.workViewer");

  return (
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
              {title}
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
  );
}

"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { useTranslations } from "next-intl";

import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PublicWorkImage } from "@/components/studio/public-work-image";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  ASSET_NEEDS,
  SLIDE_COUNTS,
  UploadBucket,
  type AssetNeedId,
  type LocalUpload,
} from "@/components/studio/public-work-viewer-parts";

export function PublicWorkCompose({
  title,
  previewSrc,
  brief,
  setBrief,
  details,
  setDetails,
  assets,
  setAssets,
  slidesCount,
  setSlidesCount,
  products,
  references,
  productInputRef,
  referenceInputRef,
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
  assets: AssetNeedId[];
  setAssets: Dispatch<SetStateAction<AssetNeedId[]>>;
  slidesCount: (typeof SLIDE_COUNTS)[number];
  setSlidesCount: Dispatch<SetStateAction<(typeof SLIDE_COUNTS)[number]>>;
  products: LocalUpload[];
  references: LocalUpload[];
  productInputRef: RefObject<HTMLInputElement | null>;
  referenceInputRef: RefObject<HTMLInputElement | null>;
  addFiles: (files: FileList | File[], bucket: "product" | "reference") => void;
  removeUpload: (bucket: "product" | "reference", localId: string) => void;
  busy: boolean;
  startMaking: () => void;
}) {
  const t = useTranslations("studio.workViewer");
  const canStart = brief.trim().length >= 2 && assets.length > 0 && !busy;

  const toggleAsset = (id: AssetNeedId) => {
    setAssets((prev) =>
      prev.includes(id) ? prev.filter((row) => row !== id) : [...prev, id],
    );
  };

  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col md:w-[22.5rem]">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-4 sm:px-5">
        <h3 className="pr-8 text-[16px] font-semibold tracking-tight text-foreground">
          {t("startCreating")}
        </h3>

        <p className="mt-5 text-[12px] font-normal text-muted-foreground">
          {t("selectedTemplate")}
        </p>
        <div className="mt-1.5 flex items-center gap-2.5 rounded-md bg-muted/50 px-2.5 py-2">
          <PublicWorkImage
            src={previewSrc}
            className="size-10 shrink-0 rounded-none"
            imgClassName="absolute inset-0"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-normal text-foreground">
              {title}
            </p>
            <p className="truncate text-[12px] font-normal text-muted-foreground">
              {t("selectOnLeft")}
            </p>
          </div>
        </div>

        <label className="mt-5 block text-[13px] font-normal text-foreground">
          {t("briefLabel")}
          <span className="text-destructive"> *</span>
        </label>
        <Textarea
          value={brief}
          onChange={(event) => setBrief(event.target.value)}
          placeholder={t("briefPlaceholder")}
          className="mt-1.5 min-h-20 rounded-md border-none bg-muted/50 px-3.5 py-2.5 text-[13px] shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/20"
        />

        <p className="mt-5 text-[13px] font-normal text-foreground">
          {t("assetsLabel")}
          <span className="text-destructive"> *</span>
        </p>
        <div className="mt-1.5 flex flex-col gap-1">
          {ASSET_NEEDS.map((id, index) => {
            const selected = assets.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleAsset(id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] font-normal transition-colors",
                  selected
                    ? "bg-muted/50 text-foreground"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                )}
              >
                <span className="w-4 text-[12px] text-muted-foreground">
                  {String.fromCharCode(65 + index)}
                </span>
                {t(`assetNeed.${id}`)}
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-[13px] font-normal text-foreground">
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
                    ? "bg-muted/50 text-foreground"
                    : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                {count}
              </button>
            );
          })}
        </div>
        <Textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          placeholder={t("detailsPlaceholder")}
          className="mt-1.5 min-h-16 rounded-md border-none bg-muted/50 px-3.5 py-2.5 text-[13px] shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/20"
        />

        <UploadBucket
          label={t("referenceUpload")}
          hint={t("uploadHint")}
          items={references}
          inputRef={referenceInputRef}
          onPick={(files) => addFiles(files, "reference")}
          onRemove={(id) => removeUpload("reference", id)}
        />
        <UploadBucket
          label={t("productUpload")}
          hint={t("uploadHint")}
          items={products}
          inputRef={productInputRef}
          onPick={(files) => addFiles(files, "product")}
          onRemove={(id) => removeUpload("product", id)}
        />
      </div>

      <div className="flex shrink-0 flex-col gap-2 px-4 pb-4 sm:px-5">
        <Button
          type="button"
          className="w-full"
          disabled={!canStart}
          onClick={() => startMaking()}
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

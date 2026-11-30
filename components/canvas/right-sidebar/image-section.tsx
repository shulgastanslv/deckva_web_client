"use client";

import { useTranslations } from "next-intl";
import { CropIcon as Crop } from "@/components/icons/crop";
import { UploadIcon as Upload } from "@/components/icons/upload";
import { LayersIcon as Layers2 } from "@/components/icons/layers";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { ScanSearchIcon as ScanSearch } from "@/components/icons/scan-search";
import { CopyMinusIcon } from "@/components/icons/copy-minus";
import { Button } from "@/components/ui/button";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { ImageToolStage } from "@/components/canvas/image-tool-stage";
import { Segmented } from "@/components/canvas/right-sidebar/chips";
import { FieldLabel } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { openCropFromSelection } from "@/components/canvas/right-sidebar/use-layer-actions";
import { btnRound } from "@/components/canvas/right-sidebar/types";
import type { UpscaleScale } from "@/actions/image-tools";

export function ImageSection() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  if (!api.isImage) return null;

  return (
    <CollapsibleGroup id="rs-image" title={t("image")} defaultOpen>
      {api.develop ? (
        <ImageToolStage
          develop={api.develop}
          label={api.develop.tool === "upscale" ? t("upscale") : t("removeBg")}
          onRetry={api.retryImageTool}
        />
      ) : null}
      <div className="flex gap-1.5">
        <SidebarTip label={t("crop")} className="min-w-0 flex-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={`w-full justify-center gap-2 text-[13px] ${btnRound}`}
            disabled={api.imageToolBusy}
            onClick={() => openCropFromSelection(api.selectedObject, api.setCropSrc)}
          >
            <Crop className="size-5" />
            {t("crop")}
          </Button>
        </SidebarTip>
        <input
          type="file"
          ref={api.fileInputRef}
          onChange={api.handleFileUpload}
          accept="image/*"
          className="hidden"
        />
        <SidebarTip label={t("replace")} className="min-w-0 flex-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`w-full justify-center gap-2 bg-muted/40 text-[13px] ${btnRound}`}
            disabled={api.imageToolBusy}
            onClick={() => api.fileInputRef.current?.click()}
          >
            <Upload className="size-5" />
            {t("replace")}
          </Button>
        </SidebarTip>
      </div>
      <div className="space-y-2">
        <FieldLabel>{t("enhance")}</FieldLabel>
        <ToolButton
          label={api.enhanceBusy === "remove-bg" ? t("removingBg") : t("removeBg")}
          disabled={!api.canEnhance}
          onClick={() => void api.removeBackground()}
        >
          {api.enhanceBusy === "remove-bg" ? <Loader2 className="size-4 animate-spin" /> : <CopyMinusIcon className="size-5" />}
          {api.enhanceBusy === "remove-bg" ? t("removingBg") : t("removeBg")}
        </ToolButton>
        <div className="flex gap-1.5">
          <Segmented
            value={String(api.enhanceScale)}
            options={([2, 3, 4] as UpscaleScale[]).map((value) => ({
              id: String(value),
              label: `${value}×`,
            }))}
            onChange={(id) => api.setEnhanceScale(Number(id) as UpscaleScale)}
            className="flex-1"
          />
          <SidebarTip
            label={api.enhanceBusy === "upscale" ? t("upscale") : `${t("upscale")} ${api.enhanceScale}×`}
            className="shrink-0"
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`gap-1.5 bg-muted/40 px-3 text-[13px] ${btnRound}`}
              disabled={!api.canEnhance}
              onClick={() => void api.upscale()}
            >
              {api.enhanceBusy === "upscale" ? <Loader2 className="size-4 animate-spin" /> : <ScanSearch className="size-5" />}
              {t("upscale")}
            </Button>
          </SidebarTip>
        </div>
        <ToolButton
          label={api.enhanceBusy === "magic-layer" ? t("splittingLayers") : t("magicLayer")}
          disabled={!api.canEnhance}
          onClick={() => void api.magicLayer()}
          muted
        >
          {api.enhanceBusy === "magic-layer" ? <Loader2 className="size-4 animate-spin" /> : <Layers2 className="size-5" />}
          {api.enhanceBusy === "magic-layer" ? t("splittingLayers") : t("magicLayer")}
        </ToolButton>
        {api.enhanceError ? (
          <p className="text-[13px] leading-snug text-destructive">{api.enhanceError}</p>
        ) : null}
      </div>
    </CollapsibleGroup>
  );
}

function ToolButton({
  label,
  disabled,
  onClick,
  muted,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  muted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <SidebarTip label={label} className="w-full">
      <Button
        type="button"
        variant={muted ? "ghost" : "default"}
        size="sm"
        className={`w-full justify-center gap-2 text-[13px] ${muted ? "bg-muted/40" : ""} ${btnRound}`}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </Button>
    </SidebarTip>
  );
}

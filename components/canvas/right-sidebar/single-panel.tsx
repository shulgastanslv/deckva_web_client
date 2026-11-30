"use client";

import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";
import { UploadIcon as Upload } from "@/components/icons/upload";
import { Button } from "@/components/ui/button";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { FiltersControls } from "@/components/canvas/filters-controls";
import { InspectorAssets } from "@/components/canvas/inspector-assets";
import { ObjectTransformPanel } from "@/components/canvas/object-transform-panel";
import { canUngroup } from "@/lib/canvas/group";
import { ArrangeChip } from "@/components/canvas/right-sidebar/chips";
import { FillSection } from "@/components/canvas/right-sidebar/fill-section";
import { ImageSection } from "@/components/canvas/right-sidebar/image-section";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { LookSection } from "@/components/canvas/right-sidebar/look-section";
import { TextSection } from "@/components/canvas/right-sidebar/text-section";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function SinglePanel() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  if (!api.formValues || !api.selectedObject || !api.canvas) return null;
  const target =
    api.selectedObject.type === "activeselection"
      ? ((api.selectedObject as FabricObject & { getObjects: () => FabricObject[] }).getObjects()[0] ??
        api.selectedObject)
      : api.selectedObject;

  return (
    <div className="flex flex-col gap-1 pb-4 pt-1">
      <div className="px-3 pb-2 pt-1">
        <ObjectTransformPanel
          object={target}
          canvas={api.canvas}
          onCommit={() => api.manager?.commit()}
          onFormSync={(patch) => api.setFormValues((prev) => (prev ? { ...prev, ...patch } : null))}
          size={{
            width: api.formValues.width,
            height: api.formValues.height,
            onWidth: api.setWidth,
            onHeight: api.setHeight,
          }}
        />
      </div>
      {canUngroup(api.selectedObject) || (api.canImportImage && !api.isImage) ? (
        <div className="space-y-2 px-3 pb-2">
          {canUngroup(api.selectedObject) ? (
            <ArrangeChip
              onClick={api.ungroupSelected}
              title={api.isCode ? t("breakCodeBlock") : t("breakGroup")}
            >
              {api.isCode ? t("breakCodeBlock") : t("breakGroup")}
            </ArrangeChip>
          ) : null}
          {api.canImportImage && !api.isImage ? (
            <>
              <input
                type="file"
                ref={api.fileInputRef}
                onChange={api.handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <SidebarTip label={t("fillWithImage")} className="w-full">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className={`w-full justify-center gap-2 text-[13px] ${btnRound}`}
                  onClick={() => api.fileInputRef.current?.click()}
                >
                  <Upload className="size-5" />
                  {t("fillWithImage")}
                </Button>
              </SidebarTip>
            </>
          ) : null}
        </div>
      ) : null}
      {(api.isImage || api.canImportImage) && api.selectedObject ? (
        <InspectorAssets target={api.selectedObject} isImage={api.isImage} canFill={api.canImportImage} />
      ) : null}
      <ImageSection />
      {api.isImage ? (
        <CollapsibleGroup id="rs-filters" title={t("filters")} defaultOpen>
          <FiltersControls />
        </CollapsibleGroup>
      ) : null}
      <TextSection />
      <FillSection />
      <LookSection />
    </div>
  );
}

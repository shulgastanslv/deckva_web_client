"use client";

import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { FiltersControls } from "@/components/canvas/filters-controls";
import { InspectorAssets } from "@/components/canvas/inspector-assets";
import { ObjectTransformPanel } from "@/components/canvas/object-transform-panel";
import { TEXT_STYLES } from "@/lib/canvas/document";
import { FillSection } from "@/components/canvas/right-sidebar/fill-section";
import { ImageSection } from "@/components/canvas/right-sidebar/image-section";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { LookSection } from "@/components/canvas/right-sidebar/look-section";
import { SlideScope } from "@/components/canvas/right-sidebar/slide-scope";
import { TextSection } from "@/components/canvas/right-sidebar/text-section";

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
      {api.styleOffer && api.isText ? (
        <div className="px-3.5 pb-2">
          <SlideScope
            prompt={t("styleOfferPrompt", {
              style:
                TEXT_STYLES.find((style) => style.id === api.styleOffer)?.label.toLowerCase() ??
                api.styleOffer,
            })}
            onAll={api.applyStyleToCarousel}
            onMarked={() => api.applyStyleToSlides(api.markedSlideIds)}
            onThis={() => api.setStyleOffer(null)}
          />
        </div>
      ) : null}
      <LookSection />
    </div>
  );
}

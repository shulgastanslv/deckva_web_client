"use client";

import { useTranslations } from "next-intl";
import { ColorPicker } from "@/components/ui/color-picker";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { Switch } from "@/components/ui/switch";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { FontSelect } from "@/components/canvas/font-select";
import { ObjectTransformPanel } from "@/components/canvas/object-transform-panel";
import { ArrangeBlock } from "@/components/canvas/right-sidebar/arrange-block";
import { Segmented } from "@/components/canvas/right-sidebar/chips";
import { BlendSelect, FieldLabel, NumberField } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { TextStyleControls } from "@/components/canvas/right-sidebar/text-style-controls";
import { cn } from "@/lib/utils";
import { controlH } from "@/components/ui/control";
import type { FabricObject } from "fabric";

export function MultiPanel() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  if (!api.formValues || !api.selectedObject || !api.canvas) return <ArrangeBlock />;

  return (
    <div className="flex flex-col gap-3 pb-6 pt-3">
      <div className="px-3.5">
        <ObjectTransformPanel
          object={api.selectedObject}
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
      <ArrangeBlock />
      {api.sharedText ? (
        <CollapsibleGroup id="rs-multi-text" title={t("typography")} defaultOpen>
          <TextStyleControls />
          <FontSelect
            value={api.formValues.fontFamily ?? "Inter"}
            onChange={(family) => api.changeFont(family, false)}
          />
          <NumberField
            label={t("size")}
            value={api.formValues.fontSize ?? 32}
            onChange={(v) => {
              api.updateProp("fontSize", v);
              api.noteStyleEdit();
            }}
            min={8}
            max={500}
            unit="px"
          />
          <NumberField
            label={t("lineHeight")}
            value={api.formValues.lineHeight ?? 1.16}
            onChange={(v) => {
              api.updateProp("lineHeight", v);
              api.noteStyleEdit();
            }}
            min={0.8}
            max={2.5}
            step={0.05}
            decimals={2}
          />
          <Segmented
            value={api.formValues.textAlign ?? "left"}
            options={api.textAlignOptions}
            onChange={(align) => api.updateProp("textAlign", align)}
          />
        </CollapsibleGroup>
      ) : null}
      <CollapsibleGroup id="rs-multi-color" title={t("color")} defaultOpen>
        <ColorPicker
          label={t("fill")}
          value={api.formValues.fill}
          onChange={(hex) => {
            api.setFormValues((prev) =>
              prev ? { ...prev, fill: hex, gradientFrom: null, gradientTo: null } : null,
            );
            api.updateSelected({ fill: hex, swibpSlot: "" } as Partial<FabricObject>);
          }}
        />
        <ColorPicker
          label={t("stroke")}
          value={api.formValues.stroke}
          onChange={(hex) => api.updateProp("stroke", hex)}
        />
        <NumberField
          label={t("strokeWidth")}
          value={api.formValues.strokeWidth}
          onChange={(v) => api.updateProp("strokeWidth", v)}
          min={0}
          max={40}
          unit="px"
        />
      </CollapsibleGroup>
      <CollapsibleGroup id="rs-multi-look" title={t("appearance")} defaultOpen={false}>
        <NumberField
          label={t("opacity")}
          value={Math.round(api.formValues.opacity * 100)}
          onChange={(v) => api.updateProp("opacity", v / 100)}
          min={0}
          max={100}
          unit="%"
        />
        <div className="flex flex-col gap-1.5">
          <FieldLabel>Blend</FieldLabel>
          <BlendSelect
            value={api.formValues.blendMode ?? "source-over"}
            onChange={(value) => api.updateProp("blendMode", value, "globalCompositeOperation")}
          />
        </div>
        <div className={cn("flex items-center justify-between gap-2 rounded-md bg-muted/40 px-3.5", controlH)}>
          <FieldLabel>Shadow</FieldLabel>
          <SidebarTip label={t("enableShadow")}>
            <Switch
              checked={api.formValues.hasShadow}
              onCheckedChange={api.toggleShadow}
              aria-label={t("enableShadow")}
            />
          </SidebarTip>
        </div>
      </CollapsibleGroup>
    </div>
  );
}

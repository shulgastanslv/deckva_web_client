"use client";

import { useTranslations } from "next-intl";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { ColorPicker } from "@/components/ui/color-picker";
import { Switch } from "@/components/ui/switch";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import type { MaskKind } from "@/lib/canvas/object-appearance";
import { Segmented } from "@/components/canvas/right-sidebar/chips";
import { BlendSelect, FieldLabel, NumberField } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";

export function LookSection() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  if (!api.formValues) return null;
  const values = api.formValues;
  const locked = Boolean(values.isLocked);

  return (
    <>
      <CollapsibleGroup id="rs-appearance" title={t("appearance")} defaultOpen={false}>
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>{locked ? t("unlock") : t("lock")}</FieldLabel>
          <SidebarTip label={locked ? t("unlock") : t("lock")}>
            <Switch
              checked={locked}
              onCheckedChange={() => api.toggleLock()}
              aria-label={locked ? t("unlock") : t("lock")}
            />
          </SidebarTip>
        </div>
        <NumberField
          label={t("opacity")}
          value={Math.round(values.opacity * 100)}
          onChange={(value) => api.updateProp("opacity", value / 100)}
          min={0}
          max={100}
          unit="%"
        />
        {api.canHaveRadius ? (
          <NumberField
            label={t("cornerRadius")}
            value={values.rx ?? 0}
            onChange={api.updateCornerRadius}
            min={0}
            max={120}
            unit="px"
          />
        ) : null}
        <NumberField
          label={t("padding")}
          value={values.padding}
          onChange={(value) => api.updateProp("padding", value)}
          min={0}
          max={60}
          unit="px"
        />
        <div className="flex flex-col gap-1.5">
          <FieldLabel>{t("mask")}</FieldLabel>
          <Segmented
            value={(values.mask ?? "none") as MaskKind}
            options={[
              { id: "none" as MaskKind, label: t("maskNone") },
              { id: "circle" as MaskKind, label: t("maskCircle") },
              { id: "rounded" as MaskKind, label: t("maskRound") },
            ]}
            onChange={api.setMask}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <FieldLabel>Blend</FieldLabel>
          <BlendSelect
            value={values.blendMode ?? "source-over"}
            onChange={(value) => api.updateProp("blendMode", value, "globalCompositeOperation")}
          />
        </div>
      </CollapsibleGroup>
      <CollapsibleGroup
        id="rs-effects"
        title={t("shadow")}
        defaultOpen={false}
        headerRight={
          <SidebarTip label={t("enableShadow")}>
            <Switch
              checked={values.hasShadow}
              onCheckedChange={api.toggleShadow}
              aria-label={t("enableShadow")}
            />
          </SidebarTip>
        }
      >
        {values.hasShadow ? (
          <div className="flex flex-col gap-3">
            <ColorPicker
              label={t("color")}
              value={values.shadowColor.slice(0, 7)}
              onChange={(hex) => api.updateShadowProp("shadowColor", hex)}
            />
            <NumberField
              label={t("blur")}
              value={values.shadowBlur}
              onChange={(value) => api.updateShadowProp("shadowBlur", value)}
              min={0}
              max={50}
              unit="px"
            />
            <NumberField
              label={t("offset")}
              value={values.shadowOffsetY}
              onChange={(value) => api.updateShadowProp("shadowOffsetY", value)}
              min={-30}
              max={50}
              unit="px"
            />
          </div>
        ) : (
          <p className="text-[13px] text-muted-foreground">{t("shadowHint")}</p>
        )}
      </CollapsibleGroup>
    </>
  );
}

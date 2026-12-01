"use client";

import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";
import { Button } from "@/components/ui/button";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { ColorPicker } from "@/components/ui/color-picker";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { PALETTE_SLOTS } from "@/lib/canvas/document";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/canvas/right-sidebar/chips";
import { NumberField } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function FillSection() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  if (!api.formValues) return null;
  const values = api.formValues;

  return (
    <CollapsibleGroup id="rs-fill" title={t("color")} defaultOpen={!api.isImage}>
      {!api.isImage ? (
        <>
          <div className="grid grid-cols-4 gap-1 rounded-md bg-muted/40 p-1.5">
            {PALETTE_SLOTS.map((slot) => (
              <Tooltip key={slot.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={slot.label}
                    onClick={() => api.assignFillSlot(slot.id)}
                    className={cn(
                      "flex items-center justify-center rounded-md py-1.5 transition-colors",
                      api.boundSlot === slot.id ? "bg-background" : "hover:bg-muted/60",
                    )}
                  >
                    <span
                      className="size-8 rounded-full ring-1 ring-border/50"
                      style={{ backgroundColor: api.palette[slot.id] }}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6}>
                  {slot.label}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
          <Segmented
            value={values.gradientFrom ? "gradient" : "solid"}
            options={[
              { id: "solid", label: t("solid") },
              { id: "gradient", label: t("gradient") },
            ]}
            onChange={(mode) => {
              if (mode === "solid") {
                api.clearGradient();
                return;
              }
              api.setGradient(values.gradientFrom || values.fill || "#111111", values.gradientTo || "#ffffff");
            }}
          />
          {values.gradientFrom && values.gradientTo ? (
            <>
              <ColorPicker
                label={t("start")}
                value={values.gradientFrom}
                onChange={(hex) => api.setGradient(hex, values.gradientTo || "#ffffff")}
              />
              <ColorPicker
                label={t("end")}
                value={values.gradientTo}
                onChange={(hex) => api.setGradient(values.gradientFrom || "#111111", hex)}
              />
            </>
          ) : (
            <ColorPicker
              label={api.isText ? t("textColor") : t("fill")}
              value={values.fill}
              onChange={(hex) => {
                api.setFormValues((prev) => (prev ? { ...prev, fill: hex } : null));
                api.updateSelected({ fill: hex, swibpSlot: "" } as Partial<FabricObject>);
                if (api.isText) api.noteStyleEdit();
              }}
            />
          )}
        </>
      ) : null}
      {api.isText ? (
        <ColorPicker
          label={t("background")}
          value={values.backgroundColor === "transparent" ? "" : (values.backgroundColor ?? "")}
          onChange={(hex) => api.updateProp("backgroundColor", hex)}
          trailing={
            <SidebarTip label={t("clear")}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={`px-2 text-[13px] ${btnRound}`}
                onClick={() => api.updateProp("backgroundColor", "transparent")}
              >
                {t("clear")}
              </Button>
            </SidebarTip>
          }
        />
      ) : null}
      <ColorPicker
        label={t("stroke")}
        value={values.stroke}
        onChange={(hex) => api.updateProp("stroke", hex)}
      />
      <NumberField
        label={t("strokeWidth")}
        value={values.strokeWidth}
        onChange={(value) => api.updateProp("strokeWidth", value)}
        min={0}
        max={20}
        unit="px"
      />
    </CollapsibleGroup>
  );
}

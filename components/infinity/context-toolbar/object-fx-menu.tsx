"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { CircleDashedIcon as CircleDashed } from "@/components/icons/circle-dashed";
import { CloudFogIcon as CloudFog } from "@/components/icons/cloud-fog";
import { MoreIcon as More } from "@/components/icons/more";
import { SlidersIcon as Sliders } from "@/components/icons/sliders";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PillSlider } from "@/components/ui/pill-slider";
import { useInfinityManager } from "@/context/infinity-canvas";
import { DEFAULT_OBJECT_FX, type ObjectFxState } from "@/lib/infinity/object-fx";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import {
  chipIcon,
  chipIconActive,
  IMAGE_FX_PRESETS,
  menuIconClass,
  menuPanel,
} from "./chrome";

function fxIsActive(fx: ObjectFxState) {
  return (
    fx.preset !== "none" ||
    fx.blur > 0 ||
    fx.vignette > 0 ||
    fx.brightness !== 0 ||
    fx.contrast !== 0 ||
    fx.saturation !== 0
  );
}

/** Shared effects / blur / vignette controls for images, frames and figures. */
export function ObjectFxMenu({ trigger = "sliders" }: { trigger?: "more" | "sliders" }) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fx, setFx] = useState<ObjectFxState>(DEFAULT_OBJECT_FX);

  useEffect(() => {
    if (
      selectionKind !== "image" &&
      selectionKind !== "frame" &&
      selectionKind !== "shape" &&
      selectionKind !== "path"
    ) {
      return;
    }
    setFx(manager?.getActiveObjectFx() ?? DEFAULT_OBJECT_FX);
  }, [manager, selectionKind]);

  const TriggerIcon = trigger === "more" ? More : Sliders;
  const active = fxIsActive(fx);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(chipIcon, active && chipIconActive)}
          aria-label={t("effects")}
        >
          <TriggerIcon className={menuIconClass} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={menuPanel}>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
            <Sparkles className={menuIconClass} />
            {t("effects")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            className="w-72 space-y-3 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
          >
            <div className="flex flex-wrap gap-1">
              {IMAGE_FX_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-[12px] font-normal transition-colors",
                    fx.preset === preset
                      ? "bg-muted/60 text-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                  onClick={() => {
                    setFx((prev) => ({ ...prev, preset }));
                    void manager?.setActiveObjectFx({ preset });
                  }}
                >
                  {t(`fxPreset.${preset}`)}
                </button>
              ))}
            </div>
            <PillSlider
              label={t("brightness")}
              value={fx.brightness}
              min={-100}
              max={100}
              onValueChange={(brightness) =>
                setFx((prev) => ({ ...prev, brightness }))
              }
              onValueCommit={(brightness) =>
                void manager?.setActiveObjectFx({ brightness })
              }
            />
            <PillSlider
              label={t("contrast")}
              value={fx.contrast}
              min={-100}
              max={100}
              onValueChange={(contrast) =>
                setFx((prev) => ({ ...prev, contrast }))
              }
              onValueCommit={(contrast) =>
                void manager?.setActiveObjectFx({ contrast })
              }
            />
            <PillSlider
              label={t("saturation")}
              value={fx.saturation}
              min={-100}
              max={100}
              onValueChange={(saturation) =>
                setFx((prev) => ({ ...prev, saturation }))
              }
              onValueCommit={(saturation) =>
                void manager?.setActiveObjectFx({ saturation })
              }
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
            <CloudFog className={menuIconClass} />
            {t("blur")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
          >
            <PillSlider
              label={t("blur")}
              value={fx.blur}
              min={0}
              max={100}
              suffix="%"
              onValueChange={(blur) => setFx((prev) => ({ ...prev, blur }))}
              onValueCommit={(blur) => void manager?.setActiveObjectFx({ blur })}
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
            <CircleDashed className={menuIconClass} />
            {t("vignette")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
          >
            <PillSlider
              label={t("vignette")}
              value={fx.vignette}
              min={0}
              max={100}
              suffix="%"
              onValueChange={(vignette) =>
                setFx((prev) => ({ ...prev, vignette }))
              }
              onValueCommit={(vignette) =>
                void manager?.setActiveObjectFx({ vignette })
              }
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

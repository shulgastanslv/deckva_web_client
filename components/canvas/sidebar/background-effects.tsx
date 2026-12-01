"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useCanvasManager } from "@/context/canvas-manager";
import { PillSlider } from "@/components/ui/pill-slider";
import { useCanvasStore } from "@/store/useCanvasStore";
import type { SlideBgEffects } from "@/lib/canvas/effects";
import { Image as FabricImage } from "fabric";

const EMPTY: SlideBgEffects = { vignette: 0, grain: 0, blur: 0 };

export function BackgroundEffects() {
  const t = useTranslations("editor.background");
  const manager = useCanvasManager();
  const currentSlideId = useCanvasStore((s) => s.currentSlideId);
  const [effects, setEffects] = useState<SlideBgEffects>(EMPTY);
  const [hasImageBg, setHasImageBg] = useState(false);

  const sync = () => {
    if (!manager) {
      setEffects(EMPTY);
      setHasImageBg(false);
      return;
    }
    setEffects(manager.effects.getSlideEffects());
    setHasImageBg(manager.canvas.backgroundImage instanceof FabricImage);
  };

  useEffect(() => {
    sync();
    // Slide switch / background swap refreshes store; re-read live canvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager, currentSlideId]);

  useEffect(() => {
    if (!manager) return;
    return manager.on("change", () => sync());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager]);

  const paint = (next: Partial<SlideBgEffects>, commit: boolean) => {
    if (!manager) return;
    const merged = { ...effects, ...next };
    setEffects(merged);
    if (typeof next.vignette === "number") manager.effects.setVignette(next.vignette);
    if (typeof next.grain === "number") void manager.effects.setGrain(next.grain);
    if (typeof next.blur === "number") manager.effects.setBackgroundBlur(next.blur);
    setHasImageBg(manager.canvas.backgroundImage instanceof FabricImage);
    if (commit) manager.commit();
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="px-0.5 text-[12px] leading-snug text-muted-foreground">{t("effectsHint")}</p>
      <PillSlider
        label={t("vignette")}
        min={0}
        max={1}
        step={0.01}
        value={effects.vignette}
        formatValue={(n) => `${Math.round(n * 100)}%`}
        onValueChange={(vignette) => paint({ vignette }, false)}
        onValueCommit={(vignette) => paint({ vignette }, true)}
      />
      <PillSlider
        label={t("grain")}
        min={0}
        max={1}
        step={0.01}
        value={effects.grain}
        formatValue={(n) => `${Math.round(n * 100)}%`}
        onValueChange={(grain) => paint({ grain }, false)}
        onValueCommit={(grain) => paint({ grain }, true)}
      />
      <PillSlider
        label={t("blur")}
        min={0}
        max={40}
        step={1}
        value={effects.blur}
        suffix="px"
        disabled={!hasImageBg && effects.blur <= 0}
        onValueChange={(blur) => paint({ blur }, false)}
        onValueCommit={(blur) => paint({ blur }, true)}
      />
      {!hasImageBg ? (
        <p className="px-0.5 text-[11px] leading-snug text-muted-foreground">{t("blurImageHint")}</p>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ApplyAcrossSlidesButton } from "@/components/infinity/apply-across-slides-offer";
import { Button } from "@/components/ui/button";
import { DownloadIcon as Download } from "@/components/icons/download";
import { PauseIcon as Pause } from "@/components/icons/pause";
import { PlayIcon as Play } from "@/components/icons/play";
import { ScissorsIcon as Scissors } from "@/components/icons/scissors";
import { VolumeIcon as Volume } from "@/components/icons/volume";
import { VolumeXIcon as VolumeX } from "@/components/icons/volume-x";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import {
  chip,
  chipIcon,
  chipIconActive,
  menuIconClass,
  shell,
} from "./chrome";
import { FloatingAboveSelection } from "./floating-above-selection";
import { OpacityControl } from "./opacity-control";

export function MediaBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(selectionKind === "video");
  const [label, setLabel] = useState<string | null>(null);
  const isAudio = selectionKind === "audio";

  useEffect(() => {
    if (selectionKind !== "video" && selectionKind !== "audio") return;
    const sync = () => {
      setPlaying(manager?.isActiveMediaPlaying() ?? false);
      setMuted(manager?.isActiveMediaMuted() ?? selectionKind === "video");
      setLabel(manager?.getActiveMediaLabel() ?? null);
    };
    sync();
    const id = window.setInterval(sync, 400);
    return () => window.clearInterval(id);
  }, [manager, selectionKind]);

  return (
    <FloatingAboveSelection>
      <div className="flex flex-col items-center gap-1.5">
        {isAudio && label ? (
          <p className="max-w-[16rem] truncate rounded-md bg-background/90 px-2 py-0.5 text-[11px] text-muted-foreground shadow-sm dark:bg-background">
            {label}
          </p>
        ) : null}
        <div className={shell}>
          {isAudio ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={cn(chip, "gap-1.5 px-2.5")}
              aria-label={t("trimMedia")}
              disabled
              title={t("trimMediaSoon")}
            >
              <Scissors className={menuIconClass} />
              <span>{t("trimMedia")}</span>
            </Button>
          ) : null}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(chipIcon, playing && chipIconActive)}
            aria-label={playing ? t("pauseMedia") : t("playMedia")}
            onClick={() => {
              manager?.toggleActiveMediaPlayback();
              setPlaying(manager?.isActiveMediaPlaying() ?? !playing);
            }}
          >
            {playing ? (
              <Pause className={menuIconClass} />
            ) : (
              <Play className={menuIconClass} />
            )}
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={chipIcon}
            aria-label={t("downloadMedia")}
            onClick={() => manager?.downloadActiveMedia()}
          >
          <Download className={menuIconClass} />
        </Button>
        <OpacityControl />
        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={cn(chipIcon, muted && chipIconActive)}
            aria-label={muted ? t("unmuteMedia") : t("muteMedia")}
            onClick={() => {
              const next = !muted;
              manager?.setActiveMediaMuted(next);
              setMuted(next);
            }}
          >
            {muted ? (
              <VolumeX className={menuIconClass} />
            ) : (
              <Volume className={menuIconClass} />
            )}
          </Button>
        </div>
      </div>
    </FloatingAboveSelection>
  );
}

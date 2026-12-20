"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ImageIcon as ImageIcon } from "@/components/icons/image";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";

import {
  chip,
  menuIconClass,
  shell,
  TOOLBAR_GAP,
  TOOLBAR_H,
} from "./context-toolbar/chrome";
import { FloatingAboveSelection } from "./context-toolbar/floating-above-selection";

export function FrameBackgroundOffer() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!manager || typeof manager.onFrameBgOffer !== "function") {
      setOpen(false);
      return;
    }
    const unsub = manager.onFrameBgOffer((payload) => {
      setOpen(Boolean(payload));
    });
    return () => {
      unsub();
    };
  }, [manager]);

  if (!open) return null;

  return (
    <FloatingAboveSelection gap={TOOLBAR_GAP + TOOLBAR_H + 8}>
      <div className={shell}>
        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          onClick={() => {
            void manager?.acceptFrameBackgroundOffer();
          }}
        >
          <ImageIcon className={menuIconClass} />
          <span>{t("useAsFrameBg")}</span>
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => manager?.dismissFrameBackgroundOffer()}
        >
          {t("useAsFrameBgDismiss")}
        </button>
      </div>
    </FloatingAboveSelection>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { GalleryHorizontalIcon as GalleryHorizontal } from "@/components/icons/gallery-horizontal";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";
import { EqualIcon } from "../icons/equal";

export function ApplyAcrossSlidesButton({
  className,
  iconClassName,
}: {
  className: string;
  iconClassName: string;
}) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [available, setAvailable] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!manager) {
      setAvailable(false);
      setPending(false);
      return;
    }
    const sync = () => {
      setAvailable(manager.canApplyActiveAcrossSlides());
    };
    sync();
    const unsubOffer = manager.onApplyAcrossSlidesOffer((payload) => {
      setPending(Boolean(payload));
      sync();
    });
    const unsubSelection = manager.onSelection(() => {
      sync();
    });
    return () => {
      unsubOffer();
      unsubSelection();
    };
  }, [manager, selectionKind]);

  if (!available) return null;

  return (
    <button
      type="button"
      className={cn(className, "relative", pending && "bg-muted/40")}
      aria-label={t("applyAcrossAction")}
      title={t("applyAcrossAction")}
      onClick={() => {
        void manager?.applyActiveAcrossSlides();
      }}
    >
      <EqualIcon className={iconClassName} />
      {pending ? (
        <span
          aria-hidden
          className="absolute top-1 right-1 size-1.5 rounded-full bg-red-500"
        />
      ) : null}
    </button>
  );
}

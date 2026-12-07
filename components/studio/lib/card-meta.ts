"use client";

import { useLocale } from "next-intl";

import { formatBoardDate } from "@/components/studio/lib/format";
import { CANVAS_RATIOS, type RatioKey } from "@/lib/types";

export function useCardMeta() {
  const locale = useLocale();

  const dimensions = (value: string) => {
    const size = CANVAS_RATIOS[value as RatioKey];
    if (!size) return value;
    return `${value}`;
  };

  const size = (aspect: string | null | undefined) => (aspect ? dimensions(aspect) : "");
  const when = (iso: string | null | undefined) => (iso ? formatBoardDate(iso, locale) : "");

  return { size, when };
}

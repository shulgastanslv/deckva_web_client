"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { usePublishBusy, usePublishChat } from "@/hooks/use-publish-chat";
import {
  formatBusyLabelKey,
  parseAgentFormat,
} from "@/lib/ai/formats";
import { useInfinityStore } from "@/store/useInfinityStore";

function clock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function estimateMinutes(
  mode: string | null,
  format: string | null,
  publishing: boolean,
) {
  if (publishing || mode === "publish") return 1;
  if (mode === "analyze") return 1;
  if (format === "image" || mode === "image") return 1;
  if (format === "video" || format === "reel" || mode === "video") return 3;
  return 2;
}

/** Chat status while slides generate or a carousel is published. */
export function GenerationBusyStatus({ working }: { working: boolean }) {
  const t = useTranslations("infinity.generate");
  const publishBusy = usePublishBusy();
  const publishChat = usePublishChat();
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const busyMode = useInfinityStore((s) => s.busyMode);
  const busyFormat = useInfinityStore((s) => s.busyFormat);
  const active = working || isGenerating || publishBusy;
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!active) {
      setStartedAt(null);
      return;
    }
    const start = Date.now();
    setStartedAt(start);
    setNow(start);
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [active]);

  if (!active || startedAt == null) return null;

  const publishing = publishBusy || busyMode === "publish";
  const label = publishing
    ? publishChat?.draft.existingId || useInfinityStore.getState().isPublic
      ? t("busyUpdating")
      : t("busyPublishing")
    : busyMode === "analyze"
      ? t("busyAnalyze")
      : t(formatBusyLabelKey(parseAgentFormat(busyFormat)));
  const minutes = estimateMinutes(busyMode, busyFormat, publishing);

  return (
    <div className="mb-2 flex items-center gap-2 px-0.5">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Sparkles className="size-3.5 stroke-[1.5]" />
      </span>
      <p className="min-w-0 flex-1 truncate text-[13px] font-normal text-muted-foreground">
        {label}
      </p>
      <span className="shrink-0 text-[12px] font-normal tabular-nums text-muted-foreground">
        {clock(now - startedAt)} / {t("busyEstimate", { minutes })}
      </span>
    </div>
  );
}

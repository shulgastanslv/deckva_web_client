"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { useInfinityManager } from "@/context/infinity-canvas";
import type { MockupSpec } from "@/lib/infinity/insert-spec";
import { MOCKUP_CATALOG } from "@/lib/infinity/mockup-catalog";
import { useAiMockupsQuery } from "@/lib/studio/query-hooks";
import { composeMockup } from "@/lib/infinity/render-insert";
import { cn } from "@/lib/utils";

function placePoint(manager: NonNullable<ReturnType<typeof useInfinityManager>>) {
  const vp = manager.getViewport();
  return {
    left: (-vp.panX + 180) / vp.zoom,
    top: (-vp.panY + 160) / vp.zoom,
  };
}

function mockupMaxWidth(id: string) {
  return id.includes("macbook") ||
    id.includes("ipad") ||
    id.includes("imac") ||
    id.includes("display") ||
    id.includes("landscape")
    ? 780
    : 420;
}

export function InsertTools({
  toolBtn,
  menuIconClass,
}: {
  toolBtn: string;
  menuIconClass: string;
}) {
  const t = useTranslations("infinity.insert");
  const manager = useInfinityManager();
  const [open, setOpen] = useState(false);
  const [mockupId, setMockupId] = useState(MOCKUP_CATALOG[0]?.id ?? "");
  const [mockupQuery, setMockupQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const mockupsQuery = useAiMockupsQuery();
  const catalog = mockupsQuery.data ?? MOCKUP_CATALOG;

  const mockups = useMemo(() => {
    const q = mockupQuery.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter((item) => item.label.toLowerCase().includes(q));
  }, [catalog, mockupQuery]);

  const placeMockup = async () => {
    const mockup = catalog.find((item) => item.id === mockupId) ?? null;
    if (!mockup || !manager) return;
    const spec: MockupSpec = { mockupId };
    setBusy(true);
    try {
      const dataUrl = await composeMockup(mockup.src);
      const point = placePoint(manager);
      await manager.addInsertImage(
        dataUrl,
        point.left,
        point.top,
        "mockup",
        spec,
        mockupMaxWidth(mockup.id),
      );
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t("mockups")}
              className={toolBtn}
            >
              <Smartphone className={menuIconClass} />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={8}>
          {t("mockups")}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        side="top"
        align="center"
        sideOffset={10}
        className="flex w-[22rem] flex-col gap-2"
      >
        <p className="text-[13px] text-foreground">{t("mockups")}</p>
        <Input
          value={mockupQuery}
          onChange={(e) => setMockupQuery(e.target.value)}
          placeholder={t("searchMockups")}
        />
        <div className="grid max-h-64 grid-cols-3 gap-2 overflow-auto">
          {mockups.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn(
                "flex flex-col gap-1 rounded-md bg-muted/30 p-1.5 text-left hover:bg-muted/50",
                mockupId === item.id && "bg-muted/60",
              )}
              onClick={() => setMockupId(item.id)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.thumb} alt="" className="h-16 w-full object-contain" />
              <span className="line-clamp-2 text-[11px] text-muted-foreground">{item.label}</span>
            </button>
          ))}
        </div>
        <Button type="button" disabled={busy || !mockupId} onClick={() => void placeMockup()}>
          {t("place")}
        </Button>
      </PopoverContent>
    </Popover>
  );
}

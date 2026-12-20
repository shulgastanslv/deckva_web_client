"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
import { ChartColumnIncreasingIcon as ChartColumn } from "@/components/icons/chart-column-increasing";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  formatChartRows,
  formatLayoutItems,
  parseChartRows,
  parseLayoutItems,
  type ChartKind,
  type ChartSpec,
  type InsertKind,
  type LayoutKind,
  type LayoutSpec,
  type MockupSpec,
} from "@/lib/infinity/insert-spec";
import { MOCKUP_CATALOG, mockupById } from "@/lib/infinity/mockup-catalog";
import {
  composeMockup,
  renderChart,
  renderLayout,
} from "@/lib/infinity/render-insert";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const CHARTS: ChartKind[] = ["bar", "pie", "line"];
const LAYOUTS: LayoutKind[] = ["columns", "timeline", "compare", "icons", "cards"];

function placePoint(manager: NonNullable<ReturnType<typeof useInfinityManager>>) {
  const vp = manager.getViewport();
  return {
    left: (-vp.panX + 180) / vp.zoom,
    top: (-vp.panY + 160) / vp.zoom,
  };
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
  const insertEdit = useInfinityStore((s) => s.insertEdit);
  const [open, setOpen] = useState<InsertKind | null>(null);
  const [chartType, setChartType] = useState<ChartKind>("bar");
  const [chartTitle, setChartTitle] = useState("");
  const [chartRows, setChartRows] = useState("");
  const [layoutKind, setLayoutKind] = useState<LayoutKind>("columns");
  const [layoutTitle, setLayoutTitle] = useState("");
  const [layoutItems, setLayoutItems] = useState("");
  const [mockupId, setMockupId] = useState(MOCKUP_CATALOG[0]?.id ?? "");
  const [mockupQuery, setMockupQuery] = useState("");
  const [screenshot, setScreenshot] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const editing = insertEdit?.kind === open;

  useEffect(() => {
    if (!chartTitle) setChartTitle(t("chartTitle"));
    if (!chartRows) setChartRows(t("chartSample"));
    if (!layoutTitle) setLayoutTitle(t("layoutTitle"));
    if (!layoutItems) setLayoutItems(t("layoutSample"));
  }, [chartRows, chartTitle, layoutItems, layoutTitle, t]);

  useEffect(() => {
    if (!insertEdit) return;
    setOpen(insertEdit.kind);
    if (insertEdit.kind === "chart") {
      const spec = insertEdit.spec as ChartSpec;
      setChartType(spec.type);
      setChartTitle(spec.title);
      setChartRows(formatChartRows(spec.rows));
    } else if (insertEdit.kind === "layout") {
      const spec = insertEdit.spec as LayoutSpec;
      setLayoutKind(spec.kind);
      setLayoutTitle(spec.title);
      setLayoutItems(formatLayoutItems(spec.items));
    } else {
      const spec = insertEdit.spec as MockupSpec;
      setMockupId(spec.mockupId);
      setScreenshot(spec.screenshot);
    }
  }, [insertEdit]);

  const mockups = useMemo(() => {
    const q = mockupQuery.trim().toLowerCase();
    if (!q) return MOCKUP_CATALOG;
    return MOCKUP_CATALOG.filter((item) => item.label.toLowerCase().includes(q));
  }, [mockupQuery]);

  const close = () => {
    setOpen(null);
    useInfinityStore.getState().clearInsertEdit();
  };

  const place = async (kind: InsertKind, dataUrl: string, spec: unknown, maxWidth: number) => {
    if (!manager) return;
    if (editing) {
      await manager.replaceInsertImage(dataUrl, kind, spec);
    } else {
      const point = placePoint(manager);
      await manager.addInsertImage(dataUrl, point.left, point.top, kind, spec, maxWidth);
    }
    close();
  };

  const placeChart = async () => {
    const spec: ChartSpec = {
      type: chartType,
      title: chartTitle.trim() || t("chartTitle"),
      rows: parseChartRows(chartRows),
    };
    setBusy(true);
    try {
      await place("chart", renderChart(spec), spec, 720);
    } finally {
      setBusy(false);
    }
  };

  const placeLayout = async () => {
    const spec: LayoutSpec = {
      kind: layoutKind,
      title: layoutTitle.trim() || t("layoutTitle"),
      items: parseLayoutItems(layoutItems),
    };
    setBusy(true);
    try {
      await place("layout", renderLayout(spec), spec, 760);
    } finally {
      setBusy(false);
    }
  };

  const placeMockup = async () => {
    const mockup = mockupById(mockupId);
    if (!mockup) return;
    const spec: MockupSpec = { mockupId, screenshot };
    setBusy(true);
    try {
      const dataUrl = await composeMockup(mockup.src, screenshot);
      await place("mockup", dataUrl, spec, mockup.src.includes("landscape") || mockup.id.includes("macbook") || mockup.id.includes("ipad") || mockup.id.includes("imac") || mockup.id.includes("display") ? 780 : 420);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <InsertPopover
        open={open === "chart"}
        onOpenChange={(next) => (next ? setOpen("chart") : close())}
        label={t("charts")}
        toolBtn={toolBtn}
        menuIconClass={menuIconClass}
        icon={<ChartColumn className={menuIconClass} />}
      >
        <div className="flex flex-wrap gap-1.5">
          {CHARTS.map((kind) => (
            <button
              key={kind}
              type="button"
              className={cn(
                "rounded-md bg-muted/40 px-2.5 py-1.5 text-[13px] font-normal hover:bg-muted/60",
                chartType === kind && "bg-muted/60",
              )}
              onClick={() => setChartType(kind)}
            >
              {t(kind)}
            </button>
          ))}
        </div>
        <Input value={chartTitle} onChange={(e) => setChartTitle(e.target.value)} />
        <textarea
          value={chartRows}
          onChange={(e) => setChartRows(e.target.value)}
          className="min-h-28 w-full rounded-md bg-muted/40 px-3 py-2 text-[13px] outline-none"
          placeholder={t("chartHint")}
        />
        <Button type="button" disabled={busy} onClick={() => void placeChart()}>
          {editing ? t("update") : t("place")}
        </Button>
      </InsertPopover>

      <InsertPopover
        open={open === "layout"}
        onOpenChange={(next) => (next ? setOpen("layout") : close())}
        label={t("layouts")}
        toolBtn={toolBtn}
        menuIconClass={menuIconClass}
        icon={<LayoutTemplate className={menuIconClass} />}
      >
        <div className="flex flex-wrap gap-1.5">
          {LAYOUTS.map((kind) => (
            <button
              key={kind}
              type="button"
              className={cn(
                "rounded-md bg-muted/40 px-2.5 py-1.5 text-[13px] font-normal hover:bg-muted/60",
                layoutKind === kind && "bg-muted/60",
              )}
              onClick={() => setLayoutKind(kind)}
            >
              {t(kind)}
            </button>
          ))}
        </div>
        <Input value={layoutTitle} onChange={(e) => setLayoutTitle(e.target.value)} />
        <textarea
          value={layoutItems}
          onChange={(e) => setLayoutItems(e.target.value)}
          className="min-h-28 w-full rounded-md bg-muted/40 px-3 py-2 text-[13px] outline-none"
          placeholder={t("layoutHint")}
        />
        <Button type="button" disabled={busy} onClick={() => void placeLayout()}>
          {editing ? t("update") : t("place")}
        </Button>
      </InsertPopover>

      <InsertPopover
        open={open === "mockup"}
        onOpenChange={(next) => (next ? setOpen("mockup") : close())}
        label={t("mockups")}
        toolBtn={toolBtn}
        menuIconClass={menuIconClass}
        icon={<Smartphone className={menuIconClass} />}
        wide
      >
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
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === "string") setScreenshot(reader.result);
            };
            reader.readAsDataURL(file);
            event.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
            {screenshot ? t("screenshotReady") : t("addScreenshot")}
          </Button>
          <Button type="button" disabled={busy || !mockupId} onClick={() => void placeMockup()}>
            {editing ? t("update") : t("place")}
          </Button>
        </div>
      </InsertPopover>
    </>
  );
}

function InsertPopover({
  open,
  onOpenChange,
  label,
  toolBtn,
  icon,
  wide,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  toolBtn: string;
  menuIconClass: string;
  icon: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={label}
              className={toolBtn}
            >
              {icon}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={8}>
          {label}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        side="top"
        align="center"
        sideOffset={10}
        className={cn("flex flex-col gap-2", wide ? "w-[22rem]" : "w-[18.5rem]")}
      >
        <p className="text-[13px] text-foreground">{label}</p>
        {children}
      </PopoverContent>
    </Popover>
  );
}

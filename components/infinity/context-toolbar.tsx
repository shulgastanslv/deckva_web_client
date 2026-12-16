"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { FabricObject, Textbox } from "fabric";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FontSelect } from "@/components/studio/ui/font-select";
import { AlignLeftIcon as AlignLeft } from "@/components/icons/align-left";
import { AlignCenterIcon as AlignCenter } from "@/components/icons/align-center";
import { AlignRightIcon as AlignRight } from "@/components/icons/align-right";
import { DownloadIcon as Download } from "@/components/icons/download";
import { LinkIcon as Link } from "@/components/icons/link";
import { UnlinkIcon as Unlink } from "@/components/icons/unlink";
import { SlidersIcon as Sliders } from "@/components/icons/sliders";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const shell =
  "pointer-events-auto flex items-center gap-1.5 rounded-md bg-background px-2 py-1.5 text-foreground shadow-sm dark:bg-muted/80";

const divider = "mx-0.5 h-6 w-px shrink-0 bg-border/60";

export function InfinityContextToolbar() {
  const tool = useInfinityStore((s) => s.tool);
  const selectionKind = useInfinityStore((s) => s.selectionKind);

  if (tool === "pen") return <PenBar />;
  if (selectionKind === "text") return <TextBar />;
  if (selectionKind === "frame") return <FrameBar />;
  return null;
}

function PenBar() {
  const t = useTranslations("infinity.toolbar");
  const brush = useInfinityStore((s) => s.brush);
  const manager = useInfinityManager();

  const setBrush = (partial: { color?: string; width?: number }) => {
    useInfinityStore.getState().setBrush(partial);
    manager?.setBrush(partial);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[4.75rem] z-20 flex justify-center px-4">
      <div className={shell}>
        <ColorPicker
          compact
          value={brush.color}
          onChange={(color) => setBrush({ color })}
          title={t("brushColor")}
        />
        <span className={divider} aria-hidden />
        <div className="flex items-center gap-1.5 px-1 text-[13px] font-normal text-muted-foreground">
          <Sliders className="size-4 stroke-[1.5]" />
          <input
            type="number"
            min={1}
            max={80}
            value={brush.width}
            aria-label={t("brushSize")}
            onChange={(e) => {
              const width = Math.min(
                80,
                Math.max(1, Number(e.target.value) || 1),
              );
              setBrush({ width });
            }}
            className="h-8 w-12 rounded-md border-none bg-muted/40 px-2 text-center text-[13px] text-foreground outline-none"
          />
          <span>Px</span>
        </div>
      </div>
    </div>
  );
}

function TextBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fill, setFill] = useState("#171717");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [fontWeight, setFontWeight] = useState("400");
  const [fontSize, setFontSize] = useState("48");
  const [align, setAlign] = useState("left");

  useEffect(() => {
    if (selectionKind !== "text") return;
    const obj = manager?.getActiveObject() as Textbox | null;
    if (!obj) return;
    setFill(String(obj.fill ?? "#171717"));
    setFontFamily(String(obj.fontFamily ?? "Inter").split(",")[0] ?? "Inter");
    setFontWeight(String(obj.fontWeight ?? "400"));
    setFontSize(String(Math.round(Number(obj.fontSize) || 48)));
    setAlign(String(obj.textAlign ?? "left"));
  }, [manager, selectionKind]);

  const apply = (partial: {
    fill?: string;
    fontFamily?: string;
    fontWeight?: string | number;
    fontSize?: number;
    textAlign?: string;
  }) => {
    manager?.updateActiveText(partial);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[4.75rem] z-20 flex justify-center px-4">
      <div className={cn(shell, "max-w-[min(100%,42rem)] flex-wrap")}>
        <ColorPicker
          compact
          value={fill}
          onChange={(next) => {
            setFill(next);
            apply({ fill: next });
          }}
          title={t("fill")}
        />
        <span className={divider} aria-hidden />
        <FontSelect
          compact
          value={fontFamily}
          onChange={(family) => {
            setFontFamily(family);
            apply({ fontFamily: family });
          }}
          className="min-w-[7.5rem]"
        />
        <Select
          value={fontWeight}
          onValueChange={(value) => {
            if (!value) return;
            setFontWeight(value);
            apply({ fontWeight: value });
          }}
        >
          <SelectTrigger className="w-[7rem] border-none bg-muted/40 shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="400">{t("weightRegular")}</SelectItem>
            <SelectItem value="500">{t("weightMedium")}</SelectItem>
            <SelectItem value="600">{t("weightSemibold")}</SelectItem>
            <SelectItem value="700">{t("weightBold")}</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={fontSize}
          onValueChange={(value) => {
            if (!value) return;
            setFontSize(value);
            apply({ fontSize: Number(value) });
          }}
        >
          <SelectTrigger className="w-[4.5rem] border-none bg-muted/40 shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["24", "32", "40", "48", "64", "80", "96"].map((size) => (
              <SelectItem key={size} value={size}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className={divider} aria-hidden />
        <div className="flex items-center gap-0.5">
          <AlignButton
            active={align === "left"}
            label={t("alignLeft")}
            onClick={() => {
              setAlign("left");
              apply({ textAlign: "left" });
            }}
          >
            <AlignLeft className={menuIconClass} />
          </AlignButton>
          <AlignButton
            active={align === "center"}
            label={t("alignCenter")}
            onClick={() => {
              setAlign("center");
              apply({ textAlign: "center" });
            }}
          >
            <AlignCenter className={menuIconClass} />
          </AlignButton>
          <AlignButton
            active={align === "right"}
            label={t("alignRight")}
            onClick={() => {
              setAlign("right");
              apply({ textAlign: "right" });
            }}
          >
            <AlignRight className={menuIconClass} />
          </AlignButton>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={t("textSettings")}
          onClick={() => toast.message(t("soon"))}
        >
          <Sliders className={menuIconClass} />
        </Button>
        <span className={divider} aria-hidden />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={t("exportObject")}
          onClick={() => toast.message(t("soon"))}
        >
          <Download className={menuIconClass} />
        </Button>
      </div>
    </div>
  );
}

function FrameBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [layout, setLayout] = useState<"auto" | "freeform">("freeform");
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1350);
  const [locked, setLocked] = useState(true);
  const [ratio, setRatio] = useState(1080 / 1350);

  useEffect(() => {
    if (selectionKind !== "frame") return;
    const obj = manager?.getActiveObject() as FabricObject | null;
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1080);
    setHeight(h || 1350);
    setRatio((w || 1080) / (h || 1350));
  }, [manager, selectionKind]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    manager?.updateActiveFrameSize(w, h);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[4.75rem] z-20 flex justify-center px-4">
      <div className={shell}>
        <div className="flex items-center gap-1 rounded-md bg-muted/40 p-0.5">
          <button
            type="button"
            className={cn(
              "rounded-md px-2.5 py-1.5 text-[13px] font-normal",
              layout === "auto"
                ? "bg-background text-foreground"
                : "text-muted-foreground",
            )}
            onClick={() => setLayout("auto")}
          >
            {t("layoutAuto")}
          </button>
          <button
            type="button"
            className={cn(
              "rounded-md px-2.5 py-1.5 text-[13px] font-normal",
              layout === "freeform"
                ? "bg-background text-foreground"
                : "text-muted-foreground",
            )}
            onClick={() => setLayout("freeform")}
          >
            {t("layoutFreeform")}
          </button>
        </div>
        <span className={divider} aria-hidden />
        <span className="px-1 text-[13px] text-muted-foreground">
          {t("custom")}
        </span>
        <label className="flex items-center gap-1 text-[13px] text-muted-foreground">
          W
          <input
            type="number"
            value={width}
            aria-label={t("width")}
            onChange={(e) => {
              const next = Number(e.target.value) || 1;
              if (locked) commitSize(next, next / ratio);
              else commitSize(next, height);
            }}
            className="h-8 w-16 rounded-md border-none bg-muted/40 px-2 text-foreground outline-none"
          />
        </label>
        <label className="flex items-center gap-1 text-[13px] text-muted-foreground">
          H
          <input
            type="number"
            value={height}
            aria-label={t("height")}
            onChange={(e) => {
              const next = Number(e.target.value) || 1;
              if (locked) commitSize(next * ratio, next);
              else commitSize(width, next);
            }}
            className="h-8 w-16 rounded-md border-none bg-muted/40 px-2 text-foreground outline-none"
          />
        </label>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={t("lockAspect")}
          aria-pressed={locked}
          onClick={() => {
            setLocked((v) => !v);
            setRatio(width / Math.max(1, height));
          }}
        >
          {locked ? (
            <Link className={menuIconClass} />
          ) : (
            <Unlink className={menuIconClass} />
          )}
        </Button>
      </div>
    </div>
  );
}

function AlignButton({
  children,
  active,
  label,
  onClick,
}: {
  children: ReactNode;
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn("rounded-md", active && "bg-muted/60")}
    >
      {children}
    </Button>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { HexColorPicker } from "react-colorful";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { FileSearchIcon as FileSearch } from "@/components/icons/file-search";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { SquareDashedIcon as SquareDashed } from "@/components/icons/square-dashed";
import { XIcon as X } from "@/components/icons/x";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import { normalizeHex, toPickerHex } from "@/lib/color/hex";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const BG_PRESETS = [
  "#ffffff",
  "#f5f5f5",
  "#e5e5e5",
  "#a3a3a3",
  "#525252",
  "#2a2a2a",
] as const;

const iconBtn =
  "rounded-md text-background hover:bg-background/15 hover:text-background dark:text-foreground dark:hover:bg-muted/60";

export function InfinityZoomChrome() {
  const t = useTranslations("infinity.zoom");
  const zoom = useInfinityStore((s) => s.viewport.zoom);
  const canvasBackground = useInfinityStore((s) => s.canvasBackground);
  const manager = useInfinityManager();
  const pct = Math.round(zoom * 100);

  const [bgOpen, setBgOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [minimapOpen, setMinimapOpen] = useState(false);

  return (
    <div className="pointer-events-none absolute bottom-6 left-4 z-20 flex flex-col items-start gap-2">
      {minimapOpen ? <InfinityMinimap /> : null}

      <div className="pointer-events-auto flex items-center gap-0.5 rounded-md bg-foreground/90 px-1 py-1 text-background dark:bg-muted/80 dark:text-foreground">
        <Popover open={bgOpen} onOpenChange={setBgOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t("canvasBackground")}
              aria-pressed={bgOpen}
              className={cn(iconBtn, bgOpen && "bg-background/20")}
            >
              <Circle className={menuIconClass} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            sideOffset={10}
            className="w-[240px] rounded-2xl p-0"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <CanvasBackgroundPopover
              value={canvasBackground}
              onChange={(color) =>
                useInfinityStore.getState().setCanvasBackground(color)
              }
              onClose={() => setBgOpen(false)}
            />
          </PopoverContent>
        </Popover>

        <Popover open={layersOpen} onOpenChange={setLayersOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t("layers")}
              aria-pressed={layersOpen}
              className={cn(iconBtn, layersOpen && "bg-background/20")}
            >
              <Layers className={menuIconClass} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            sideOffset={10}
            className="w-56 rounded-2xl p-2"
          >
            <LayersPopover />
          </PopoverContent>
        </Popover>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("find")}
          className={iconBtn}
          onClick={() => toast.message(t("findSoon"))}
        >
          <FileSearch className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("minimap")}
          aria-pressed={minimapOpen}
          className={cn(iconBtn, minimapOpen && "bg-background/20")}
          onClick={() => setMinimapOpen((v) => !v)}
        >
          <SquareDashed className={menuIconClass} />
        </Button>

        <span
          className="mx-0.5 h-5 w-px shrink-0 bg-background/25 dark:bg-foreground/20"
          aria-hidden
        />

        <Button
          type="button"
          variant="ghost"
          className="min-w-12 rounded-md px-2 font-normal tabular-nums text-background hover:bg-background/15 hover:text-background dark:text-foreground dark:hover:bg-muted/60"
          onClick={() => manager?.setZoom(0.25)}
          title={t("reset")}
        >
          {pct}%
        </Button>
      </div>
    </div>
  );
}

function CanvasBackgroundPopover({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (hex: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("infinity.zoom");
  const picker = toPickerHex(value || "#f5f5f5");
  const [draft, setDraft] = useState(picker);

  useEffect(() => {
    setDraft(toPickerHex(value || "#f5f5f5"));
  }, [value]);

  const apply = (hex: string) => {
    const next = normalizeHex(hex);
    if (!next) return;
    setDraft(next);
    onChange(next);
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b border-border/40 px-3.5 py-3">
        <p className="text-[14px] font-normal text-foreground">
          {t("canvasBackground")}
        </p>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={t("close")}
          onClick={onClose}
        >
          <X className="size-4 stroke-[1.5]" />
        </Button>
      </div>

      <div className="space-y-3 p-3.5">
        <HexColorPicker
          color={draft}
          onChange={apply}
          className="!h-[140px] !w-full"
        />

        <div className="flex items-center justify-between gap-2">
          {BG_PRESETS.map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              aria-label={hex}
              onClick={() => apply(hex)}
              className={cn(
                "size-7 rounded-full ring-1 ring-border/50",
                draft.toLowerCase() === hex && "ring-2 ring-foreground/40",
              )}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-md bg-muted/40 px-2.5">
          <span className="text-[13px] text-muted-foreground">#</span>
          <Input
            value={draft.replace(/^#/, "")}
            onChange={(e) => setDraft(`#${e.target.value.replace(/^#/, "")}`)}
            onBlur={() => {
              const next = normalizeHex(
                draft.startsWith("#") ? draft : `#${draft}`,
              );
              if (next) apply(next);
              else setDraft(picker);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="h-9 border-none bg-transparent px-0 shadow-none focus-visible:ring-0"
            aria-label={t("hex")}
          />
        </div>
      </div>
    </div>
  );
}

function LayersPopover() {
  const t = useTranslations("infinity.zoom");
  const manager = useInfinityManager();
  const document = useInfinityStore((s) => s.document);

  const items = useMemo(() => {
    void document;
    const canvas = manager?.canvas;
    if (!canvas) return [];
    return canvas
      .getObjects()
      .map((obj, index) => {
        const meta = obj as {
          infinityKind?: string;
          name?: string;
          text?: string;
          type?: string;
        };
        const kind = meta.infinityKind || meta.type || "object";
        const label =
          (typeof meta.name === "string" && meta.name) ||
          (meta.type === "textbox" || meta.type === "i-text"
            ? String(meta.text ?? t("layerText")).slice(0, 24)
            : `${kind} ${index + 1}`);
        return { id: index, label, kind: String(kind) };
      })
      .reverse();
  }, [document, manager, t]);

  if (items.length === 0) {
    return (
      <p className="px-2 py-3 text-[13px] text-muted-foreground">
        {t("layersEmpty")}
      </p>
    );
  }

  return (
    <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto">
      <p className="px-2 py-1.5 text-[12px] text-muted-foreground">
        {t("layers")}
      </p>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="rounded-md px-2.5 py-2 text-left text-[13px] font-normal hover:bg-muted/50"
          onClick={() => {
            const obj = manager?.canvas.getObjects()[item.id];
            if (!obj || !manager) return;
            manager.canvas.setActiveObject(obj);
            manager.canvas.requestRenderAll();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function InfinityMinimap() {
  const manager = useInfinityManager();
  const viewport = useInfinityStore((s) => s.viewport);
  const document = useInfinityStore((s) => s.document);
  const mapW = 220;
  const mapH = 140;

  const scene = useMemo(() => {
    void document;
    const canvas = manager?.canvas;
    if (!canvas) {
      return {
        objects: [] as Array<{ x: number; y: number; w: number; h: number }>,
        bounds: { minX: 0, minY: 0, maxX: 1000, maxY: 1000 },
      };
    }

    const objects = canvas.getObjects().map((obj) => {
      const bound = obj.getBoundingRect();
      return {
        x: bound.left,
        y: bound.top,
        w: Math.max(1, bound.width),
        h: Math.max(1, bound.height),
      };
    });

    let minX = 0;
    let minY = 0;
    let maxX = 1000;
    let maxY = 1000;
    if (objects.length > 0) {
      minX = Math.min(...objects.map((o) => o.x));
      minY = Math.min(...objects.map((o) => o.y));
      maxX = Math.max(...objects.map((o) => o.x + o.w));
      maxY = Math.max(...objects.map((o) => o.y + o.h));
      const pad = 120;
      minX -= pad;
      minY -= pad;
      maxX += pad;
      maxY += pad;
    }

    return { objects, bounds: { minX, minY, maxX, maxY } };
  }, [document, manager]);

  const worldW = Math.max(1, scene.bounds.maxX - scene.bounds.minX);
  const worldH = Math.max(1, scene.bounds.maxY - scene.bounds.minY);
  const scale = Math.min(mapW / worldW, mapH / worldH);

  const canvasW = manager?.canvas.width ?? 1;
  const canvasH = manager?.canvas.height ?? 1;
  const view = {
    x: -viewport.panX / viewport.zoom,
    y: -viewport.panY / viewport.zoom,
    w: canvasW / viewport.zoom,
    h: canvasH / viewport.zoom,
  };

  const toMap = (x: number, y: number, w: number, h: number) => ({
    left: (x - scene.bounds.minX) * scale,
    top: (y - scene.bounds.minY) * scale,
    width: Math.max(2, w * scale),
    height: Math.max(2, h * scale),
  });

  return (
    <div className="pointer-events-auto overflow-hidden rounded-md bg-background shadow-sm dark:bg-muted/90">
      <div className="relative" style={{ width: mapW, height: mapH }}>
        {scene.objects.map((obj, i) => {
          const box = toMap(obj.x, obj.y, obj.w, obj.h);
          return (
            <div
              key={i}
              className="absolute rounded-[2px] bg-muted-foreground/25"
              style={box}
            />
          );
        })}
        <div
          className="absolute rounded-[2px] border border-foreground/50 bg-transparent"
          style={toMap(view.x, view.y, view.w, view.h)}
        />
      </div>
    </div>
  );
}

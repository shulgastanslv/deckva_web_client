"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { HexColorPicker } from "react-colorful";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { SquareDashedIcon as SquareDashed } from "@/components/icons/square-dashed";
import { XIcon as X } from "@/components/icons/x";
import {
  infinityChromeGap,
  infinityChromeIcon,
  infinityChromeShellPad,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import { useIsPhone } from "@/hooks/use-is-phone";
import { normalizeHex, toPickerHex } from "@/lib/color/palette";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";
import { PipetteIcon } from "../icons/pipette";
import { InfinityKeyboardShortcutsMenu } from "@/components/infinity/keyboard-shortcuts-menu";

const menuIconClass = infinityChromeIcon;

const BG_PRESETS = [
  "#ffffff",
  "#f5f5f5",
  "#e5e5e5",
  "#a3a3a3",
  "#525252",
  "#2a2a2a",
] as const;

const ZOOM_PRESETS = [0.25, 0.5, 1, 2] as const;

/** Always-dark chrome bar — vertical on phone, horizontal from md up. */
const shell = cn(
  "pointer-events-auto flex items-center rounded-md text-foreground",
  "max-md:flex-col md:flex-row",
  infinityChromeGap,
  infinityChromeShellPad,
);

const iconBtn = cn(
  "flex flex-col rounded-md text-foreground hover:text-foreground/50 size-6 gap-2",
);

export function InfinityZoomChrome() {
  const t = useTranslations("infinity.zoom");
  const zoom = useInfinityStore((s) => s.viewport.zoom);
  const canvasBackground = useInfinityStore((s) => s.canvasBackground);
  const sidePanel = useInfinityStore((s) => s.sidePanel);
  const manager = useInfinityManager();
  const pct = Math.round(zoom * 100);

  const [bgOpen, setBgOpen] = useState(false);
  const [minimapOpen, setMinimapOpen] = useState(false);
  const isPhone = useIsPhone();
  const menuSide = isPhone ? "right" : "top";

  return (
    <div
      className={cn(
        "pointer-events-none absolute left-4 z-20 flex flex-col items-start gap-2",
        "bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+3.75rem)] md:bottom-[max(1.25rem,env(safe-area-inset-bottom))]",
      )}
    >
      {minimapOpen ? <InfinityMinimap /> : null}

      <div className={shell}>
        <Popover open={bgOpen} onOpenChange={setBgOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t("canvasBackground")}
              aria-pressed={bgOpen}
              className={cn(iconBtn, bgOpen && "bg-background/12 text-foreground")}
            >
              <PipetteIcon className={menuIconClass} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side={menuSide}
            align={isPhone ? "end" : "start"}
            sideOffset={10}
            className="w-[240px] rounded-md p-0"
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

        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("layers")}
          aria-pressed={sidePanel === "layers"}
          className={cn(
            iconBtn,
            sidePanel === "layers" && "bg-background/12 text-foreground",
          )}
          onClick={() => useInfinityStore.getState().toggleSidePanel("layers")}
        >
          <Layers className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("generatedFiles")}
          aria-pressed={sidePanel === "files"}
          className={cn(
            iconBtn,
            sidePanel === "files" && "bg-background/12 text-foreground",
          )}
          onClick={() => useInfinityStore.getState().toggleSidePanel("files")}
        >
          <Images className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("minimap")}
          aria-pressed={minimapOpen}
          className={cn(
            iconBtn,
            minimapOpen && "bg-background/12 text-foreground",
          )}
          onClick={() => setMinimapOpen((v) => !v)}
        >
          <SquareDashed className={menuIconClass} />
        </Button>

        <div className="hidden sm:contents">
          <InfinityKeyboardShortcutsMenu
            side={menuSide}
            triggerClassName={infinityChromeSize}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              aria-label={t("reset")}
              className={cn(
                infinityChromeSize,
                infinityChromeText,
                "shrink-0 rounded-md px-0 font-normal tabular-nums text-foreground transition-[opacity,background-color] duration-200 delay-75 hover:bg-background/12 hover:text-foreground/50 data-[state=open]:bg-background/12 md:h-10 md:min-w-10 md:px-2",
              )}
            >
              <span
                key={pct}
                className="inline-block animate-in fade-in duration-200"
              >
                {pct}%
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={menuSide}
            align="end"
            sideOffset={10}
            className="min-w-36 rounded-2xl p-1.5"
          >
            <DropdownMenuItem
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              onSelect={() => manager?.zoomToFit()}
            >
              {t("zoomFit")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {ZOOM_PRESETS.map((value) => (
              <DropdownMenuItem
                key={value}
                className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal tabular-nums"
                onSelect={() => manager?.setZoom(value)}
              >
                {Math.round(value * 100)}%
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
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

function InfinityMinimap() {
  const manager = useInfinityManager();
  const viewport = useInfinityStore((s) => s.viewport);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const mapW = 220;
  const mapH = 140;

  const scene = useMemo(() => {
    void documentEpoch;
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
  }, [documentEpoch, manager]);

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
    <div className="pointer-events-auto overflow-hidden rounded-md border-0 bg-background shadow-sm dark:shadow-none">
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

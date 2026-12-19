"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";
import type { Rect } from "fabric";
import { toast } from "sonner";

import {
  magicLayerAction,
  removeBackgroundAction,
  upscaleImageAction,
} from "@/actions/image-tools";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { AlignCenterIcon as AlignCenter } from "@/components/icons/align-center";
import { AlignJustifyIcon as AlignJustify } from "@/components/icons/align-justify";
import { AlignLeftIcon as AlignLeft } from "@/components/icons/align-left";
import { AlignRightIcon as AlignRight } from "@/components/icons/align-right";
import { BoldIcon as Bold } from "@/components/icons/bold";
import { CaseLowerIcon as CaseLower } from "@/components/icons/case-lower";
import { CaseSensitiveIcon as CaseSensitive } from "@/components/icons/case-sensitive";
import { CaseUpperIcon as CaseUpper } from "@/components/icons/case-upper";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { CornerUpLeftIcon as CornerUpLeft } from "@/components/icons/corner-up-left";
import { DownloadIcon as Download } from "@/components/icons/download";
import { GroupIcon as Group } from "@/components/icons/group";
import { UngroupIcon as Ungroup } from "@/components/icons/ungroup";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { EqualIcon as Equal } from "@/components/icons/equal";
import { CircleDashedIcon as CircleDashed } from "@/components/icons/circle-dashed";
import { CloudFogIcon as CloudFog } from "@/components/icons/cloud-fog";
import { CropIcon as Crop } from "@/components/icons/crop";
import { ImageIcon as ImageIcon } from "@/components/icons/image";
import { ImageOffIcon as ImageOff } from "@/components/icons/image-off";
import { ImageUpscaleIcon as ImageUpscale } from "@/components/icons/image-upscale";
import { Layers2Icon as Layers2 } from "@/components/icons/layers-2";
import { LinkIcon as Link } from "@/components/icons/link";
import { ListIcon as List } from "@/components/icons/list";
import { ListOrderedIcon as ListOrdered } from "@/components/icons/list-ordered";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MoreIcon as More } from "@/components/icons/more";
import { PauseIcon as Pause } from "@/components/icons/pause";
import { PlayIcon as Play } from "@/components/icons/play";
import { ScissorsIcon as Scissors } from "@/components/icons/scissors";
import { SlidersIcon as Sliders } from "@/components/icons/sliders";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { SquareUserIcon as SquareUser } from "@/components/icons/square-user";
import { StrikethroughIcon as Strikethrough } from "@/components/icons/strikethrough";
import { UnderlineIcon as Underline } from "@/components/icons/underline";
import { UnlinkIcon as Unlink } from "@/components/icons/unlink";
import { VolumeIcon as Volume } from "@/components/icons/volume";
import { VolumeXIcon as VolumeX } from "@/components/icons/volume-x";
import { XIcon as X } from "@/components/icons/x";
import { ApplyAcrossSlidesButton } from "@/components/infinity/apply-across-slides-offer";
import { ImageCropPanel } from "@/components/infinity/image-crop-panel";
import { ReplaceIcon as Replace } from "@/components/icons/replace";
import { requestReplacePhoto } from "@/lib/studio/replace-photo";
import { PillSlider } from "@/components/ui/pill-slider";
import {
  DEFAULT_IMAGE_FX,
  type ImageFxPreset,
  type ImageFxState,
} from "@/lib/infinity/image-fx";
import { DEFAULT_OBJECT_FX, type ObjectFxState } from "@/lib/infinity/object-fx";
import {
  infinityChromeGap,
  infinityChromeH,
  infinityChromeIcon,
  infinityChromeShellPad,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import { ExportModal } from "@/components/export/export-modal";
import { FontSelect } from "@/components/studio/ui/font-select";
import { useInfinityManager } from "@/context/infinity-canvas";
import { LocalStorageKey } from "@/lib/keys";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

/** Floating object chrome — compact Lovart-like density. */
const shell = cn(
  "pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center overflow-x-auto overscroll-x-contain rounded-md border-0 bg-background text-foreground shadow-sm dark:shadow-none",
  infinityChromeGap,
  infinityChromeShellPad,
);

const divider = "mx-0.5 h-5 w-px shrink-0 self-center bg-border";

const chip = cn(
  "inline-flex items-center gap-1 rounded-md bg-muted/40 px-2 font-normal text-foreground transition-colors hover:bg-muted/60 data-[state=open]:bg-muted/60",
  infinityChromeH,
  infinityChromeText,
);

const chipIcon = cn(
  "inline-flex items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted/40 data-[state=open]:bg-muted/40",
  infinityChromeSize,
);

const chipIconActive = "bg-muted/40";

const menuIconClass = infinityChromeIcon;

const segmentTrack = "flex items-center gap-0.5 rounded-md bg-muted/40 p-0.5";

const segmentBtn = cn(
  "rounded-md px-2 py-1 font-normal text-muted-foreground transition-colors",
  infinityChromeText,
);

const segmentBtnActive = "bg-background text-foreground shadow-sm";

const menuPanel =
  "min-w-36 rounded-md border-0 bg-popover p-1.5 text-popover-foreground shadow-sm dark:border-0 dark:shadow-none";

const colorSwatch =
  "inline-flex size-9 shrink-0 items-center justify-center [&_button]:!size-[1.125rem] [&_button]:rounded-full [&_button]:ring-1 [&_button]:ring-border";

const colorSwatchStroke =
  "inline-flex size-9 shrink-0 items-center justify-center [&_button]:!size-[1.125rem] [&_button]:rounded-full [&_button]:ring-2 [&_button]:ring-foreground [&_button]:ring-offset-0";

const fontSelectChip =
  "[&_button]:h-9 [&_button]:w-auto [&_button]:min-w-[5.5rem] [&_button]:max-w-[8rem] [&_button]:rounded-md [&_button]:border-none [&_button]:bg-muted/40 [&_button]:px-2 [&_button]:text-[12px] [&_button]:shadow-none hover:[&_button]:bg-muted/60";

const FRAME_PRESETS = [
  { id: "square", w: 1024, h: 1024, label: "1024 × 1024" },
  { id: "portrait", w: 1080, h: 1350, label: "1080 × 1350" },
  { id: "story", w: 1080, h: 1920, label: "1080 × 1920" },
  { id: "landscape", w: 1920, h: 1080, label: "1920 × 1080" },
] as const;

const TEXT_SIZES = [12, 14, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120] as const;

const TEXT_WEIGHTS = [
  { value: "400", labelKey: "weightRegular" as const },
  { value: "500", labelKey: "weightMedium" as const },
  { value: "600", labelKey: "weightSemibold" as const },
  { value: "700", labelKey: "weightBold" as const },
] as const;

type TextAlign = "left" | "center" | "right" | "justify";

const HEADER_SAFE = 48;
const TOOLBAR_GAP = 10;
const TOOLBAR_H = 44;

type SelectionAnchor = {
  x: number;
  top: number;
  bottom: number;
};

export function InfinityContextToolbar() {
  const tool = useInfinityStore((s) => s.tool);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [exportOpen, setExportOpen] = useState(false);

  let bar: ReactNode = null;
  if (tool === "pen") bar = <PenBar />;
  else if (selectionKind === "frame") {
    bar = <FrameBar onExport={() => setExportOpen(true)} />;
  } else if (selectionKind === "text") bar = <TextBar />;
  else if (selectionKind === "shape" || selectionKind === "path") {
    bar = <ShapeBar />;
  } else if (selectionKind === "image") bar = <ImageBar />;
  else if (selectionKind === "video" || selectionKind === "audio") {
    bar = <MediaBar />;
  } else if (selectionKind === "multi") {
    bar = <MultiBar onExport={() => setExportOpen(true)} />;
  }

  return (
    <>
      {bar}
      <ExportModal open={exportOpen} onOpenChange={setExportOpen} />
    </>
  );
}

/** Scene → CSS pixels over the canvas element (accounts for zoom/pan). */
function sceneBoundsToScreen(
  bound: { left: number; top: number; width: number; height: number },
  vpt: readonly number[],
) {
  const zoomX = vpt[0] ?? 1;
  const zoomY = vpt[3] ?? 1;
  const panX = vpt[4] ?? 0;
  const panY = vpt[5] ?? 0;
  const left = bound.left * zoomX + panX;
  const top = bound.top * zoomY + panY;
  const width = bound.width * zoomX;
  const height = bound.height * zoomY;
  return { left, top, width, height };
}

function useSelectionAnchor(enabled: boolean): SelectionAnchor | null {
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [anchor, setAnchor] = useState<SelectionAnchor | null>(null);

  useEffect(() => {
    if (!enabled || !manager) {
      setAnchor(null);
      return;
    }

    let raf = 0;
    const update = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const obj = manager.getActiveObject();
        if (!obj) {
          setAnchor(null);
          return;
        }
        // Fabric getBoundingRect is scene-space; overlay needs viewport pixels.
        const bound = sceneBoundsToScreen(
          obj.getBoundingRect(),
          manager.canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0],
        );
        setAnchor({
          x: bound.left + bound.width / 2,
          top: bound.top,
          bottom: bound.top + bound.height,
        });
      });
    };

    update();
    const canvas = manager.canvas;
    canvas.on("object:moving", update);
    canvas.on("object:scaling", update);
    canvas.on("object:rotating", update);
    canvas.on("object:modified", update);
    canvas.on("object:skewing", update);
    canvas.on("selection:created", update);
    canvas.on("selection:updated", update);
    canvas.on("selection:cleared", update);
    // Viewport changes (wheel zoom / pan) — no React store subscription.
    const onViewport = () => update();
    const unsubViewport = manager.onViewport(onViewport);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      unsubViewport();
      canvas.off("object:moving", update);
      canvas.off("object:scaling", update);
      canvas.off("object:rotating", update);
      canvas.off("object:modified", update);
      canvas.off("object:skewing", update);
      canvas.off("selection:created", update);
      canvas.off("selection:updated", update);
      canvas.off("selection:cleared", update);
    };
  }, [enabled, manager, selectionKind]);

  return anchor;
}

function FloatingAboveSelection({
  children,
  gap = TOOLBAR_GAP,
}: {
  children: ReactNode;
  gap?: number;
}) {
  const anchor = useSelectionAnchor(true);
  if (!anchor) return null;

  const placeAbove = anchor.top - gap - TOOLBAR_H >= HEADER_SAFE;
  const edge = 12;
  const vw =
    typeof window !== "undefined" ? window.innerWidth : anchor.x * 2;
  const left = Math.min(Math.max(anchor.x, edge), Math.max(edge, vw - edge));
  const style: CSSProperties = placeAbove
    ? {
        left,
        top: anchor.top - gap,
        transform: "translate(-50%, -100%)",
      }
    : {
        left,
        top: anchor.bottom + gap,
        transform: "translate(-50%, 0)",
      };

  return (
    <div
      className="pointer-events-none absolute z-20 max-w-[calc(100vw-1rem)]"
      style={style}
    >
      {children}
    </div>
  );
}

function MultiBar({ onExport }: { onExport: () => void }) {
  const t = useTranslations("infinity.toolbar");
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const grouped = Boolean(manager?.selectionIsGrouped());

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          onClick={() =>
            grouped ? manager?.ungroupSelection() : manager?.groupSelection()
          }
        >
          {grouped ? (
            <Ungroup className={menuIconClass} />
          ) : (
            <Group className={menuIconClass} />
          )}
          <span>{grouped ? tc("ungroup") : tc("group")}</span>
        </button>
        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          aria-label={t("export")}
          onClick={onExport}
        >
          <Download className={menuIconClass} />
          <span>{t("export")}</span>
        </button>
        <button
          type="button"
          className={cn(chipIcon, "text-destructive")}
          aria-label={tc("delete")}
          onClick={() => manager?.deleteSelection()}
        >
          <Trash className={menuIconClass} />
        </button>
      </div>
    </FloatingAboveSelection>
  );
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
    <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center px-3 max-md:bottom-[5.5rem] sm:px-4">
      <div className={shell}>
        <ColorPicker
          compact
          value={brush.color}
          onChange={(color) => setBrush({ color })}
          title={t("brushColor")}
          className={colorSwatch}
        />
        <span className={divider} aria-hidden />
        <label className={cn(chip, "gap-1.5")}>
          <Equal className="size-4 stroke-[1.5] text-muted-foreground" />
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
            className="w-10 bg-transparent text-center tabular-nums outline-none"
          />
          <span className="text-muted-foreground">Px</span>
        </label>
      </div>
    </div>
  );
}

function FrameBar({ onExport }: { onExport: () => void }) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const [layout, setLayout] = useState<"auto" | "freeform">("freeform");
  const [fill, setFill] = useState("#ffffff");
  const [stroke, setStroke] = useState("#e5e5e5");
  const [noFill, setNoFill] = useState(false);
  const [hasBgImage, setHasBgImage] = useState(false);
  const [bgBusy, setBgBusy] = useState(false);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1350);
  const [locked, setLocked] = useState(true);
  const [ratio, setRatio] = useState(1080 / 1350);
  const [presetLabel, setPresetLabel] = useState(t("custom"));

  useEffect(() => {
    if (selectionKind !== "frame") return;
    const obj = manager?.getActiveObject() as
      | (FabricObject & {
          infinityFrameBgSrc?: string;
          infinityFrameBgColor?: string;
        })
      | null;
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1080);
    setHeight(h || 1350);
    setRatio((w || 1080) / (h || 1350));
    const match = FRAME_PRESETS.find((p) => p.w === w && p.h === h);
    setPresetLabel(match ? match.label : t("custom"));
    const bgSrc =
      typeof obj.infinityFrameBgSrc === "string" ? obj.infinityFrameBgSrc : "";
    setHasBgImage(Boolean(bgSrc.trim()));
    const solid =
      typeof obj.infinityFrameBgColor === "string" && obj.infinityFrameBgColor
        ? obj.infinityFrameBgColor
        : typeof obj.fill === "string"
          ? obj.fill
          : "";
    const transparent = solid === "transparent" || solid === "";
    setNoFill(transparent && !bgSrc.trim());
    setFill(asCssColor(solid, "#ffffff"));
    setStroke(asCssColor(obj.stroke, "#e5e5e5"));
  }, [manager, selectionKind, t]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    const match = FRAME_PRESETS.find((p) => p.w === w && p.h === h);
    setPresetLabel(match ? match.label : t("custom"));
    manager?.updateActiveFrameSize(w, h);
  };

  const applyFill = (color: string) => {
    setFill(color);
    setNoFill(false);
    setHasBgImage(false);
    manager?.updateActiveFrameStyle({
      fill: color,
      stroke,
      strokeWidth: 1,
    });
  };

  const applyStroke = (color: string) => {
    setStroke(color);
    manager?.updateActiveFrameStyle({
      stroke: color,
      strokeWidth: 1,
    });
  };

  const toggleNoFill = () => {
    const next = !noFill;
    setNoFill(next);
    setHasBgImage(false);
    manager?.updateActiveFrameStyle({
      fill: next ? "transparent" : fill,
      stroke: next ? stroke || "#171717" : stroke,
      strokeWidth: 1,
    });
  };

  const onBgFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !manager) return;
    if (!file.type.startsWith("image/")) return;
    setBgBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("read failed"));
        };
        reader.onerror = () => reject(reader.error ?? new Error("read failed"));
        reader.readAsDataURL(file);
      });
      const ok = await manager.setActiveFrameBackgroundImage(dataUrl);
      if (ok) {
        setHasBgImage(true);
        setNoFill(false);
      }
    } catch {
      toast.error(t("frameBgImageFailed"));
    } finally {
      setBgBusy(false);
      if (bgInputRef.current) bgInputRef.current.value = "";
    }
  };

  const clearBgImage = () => {
    void manager?.setActiveFrameBackgroundImage(null).then((ok) => {
      if (ok) setHasBgImage(false);
    });
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <input
          ref={bgInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onBgFile(e.target.files)}
        />
        <ColorPicker
          compact
          value={fill}
          onChange={applyFill}
          title={t("fill")}
          className={colorSwatch}
        />
        <button
          type="button"
          aria-label={t("frameBgImage")}
          aria-pressed={hasBgImage}
          disabled={bgBusy}
          onClick={() => bgInputRef.current?.click()}
          className={cn(chipIcon, hasBgImage && chipIconActive)}
          title={t("frameBgImage")}
        >
          <ImageIcon className={menuIconClass} />
        </button>
        {hasBgImage ? (
          <button
            type="button"
            aria-label={t("frameBgImageClear")}
            onClick={clearBgImage}
            className={chipIcon}
            title={t("frameBgImageClear")}
          >
            <ImageOff className={menuIconClass} />
          </button>
        ) : null}
        <ColorPicker
          compact
          value={stroke}
          onChange={applyStroke}
          title={t("stroke")}
          className={colorSwatchStroke}
        />
        <button
          type="button"
          aria-label={t("frameStroke")}
          aria-pressed={noFill}
          onClick={toggleNoFill}
          className={cn(chipIcon, noFill && chipIconActive)}
          title={t("frameStroke")}
        >
          <Circle className={menuIconClass} />
        </button>

        <span className={divider} aria-hidden />

        <span className="px-1 text-[13px] text-muted-foreground">
          {t("layout")}
        </span>
        <div className={segmentTrack}>
          <button
            type="button"
            className={cn(segmentBtn, layout === "auto" && segmentBtnActive)}
            onClick={() => setLayout("auto")}
          >
            {t("layoutAuto")}
          </button>
          <button
            type="button"
            className={cn(
              segmentBtn,
              layout === "freeform" && segmentBtnActive,
            )}
            onClick={() => setLayout("freeform")}
          >
            {t("layoutFreeform")}
          </button>
        </div>

        <span className={divider} aria-hidden />

        <ChipSelect
          label={
            <>
              <span>{presetLabel}</span>
            </>
          }
        >
          {FRAME_PRESETS.map((preset) => (
            <DropdownMenuItem
              key={preset.id}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              onSelect={() => {
                setLocked(true);
                setRatio(preset.w / preset.h);
                commitSize(preset.w, preset.h);
              }}
            >
              {preset.label}
            </DropdownMenuItem>
          ))}
        </ChipSelect>

        <span className={divider} aria-hidden />

        <SizeFields
          width={width}
          height={height}
          locked={locked}
          onWidth={(next) => {
            if (locked) commitSize(next, next / ratio);
            else commitSize(next, height);
          }}
          onHeight={(next) => {
            if (locked) commitSize(next * ratio, next);
            else commitSize(width, next);
          }}
          onToggleLock={() => {
            setLocked((v) => !v);
            setRatio(width / Math.max(1, height));
          }}
        />

        <span className={divider} aria-hidden />

        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />

        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          aria-label={t("export")}
          onClick={onExport}
        >
          <Download className={menuIconClass} />
          <span>{t("export")}</span>
        </button>

        <ObjectFxMenu />
      </div>
    </FloatingAboveSelection>
  );
}

function asCssColor(value: unknown, fallback: string) {
  if (typeof value === "string" && value && value !== "transparent") return value;
  return fallback;
}

function SizeFields({
  width,
  height,
  locked,
  onWidth,
  onHeight,
  onToggleLock,
}: {
  width: number;
  height: number;
  locked: boolean;
  onWidth: (next: number) => void;
  onHeight: (next: number) => void;
  onToggleLock: () => void;
}) {
  const t = useTranslations("infinity.toolbar");
  return (
    <>
      <label className={cn(chip, "gap-1.5")}>
        <span className="text-muted-foreground">W</span>
        <input
          type="number"
          value={width}
          aria-label={t("width")}
          onChange={(e) => onWidth(Number(e.target.value) || 1)}
          className="w-14 bg-transparent tabular-nums text-foreground outline-none"
        />
      </label>
      <label className={cn(chip, "gap-1.5")}>
        <span className="text-muted-foreground">H</span>
        <input
          type="number"
          value={height}
          aria-label={t("height")}
          onChange={(e) => onHeight(Number(e.target.value) || 1)}
          className="w-14 bg-transparent tabular-nums text-foreground outline-none"
        />
      </label>
      <button
        type="button"
        className={chipIcon}
        aria-label={t("lockAspect")}
        aria-pressed={locked}
        onClick={onToggleLock}
      >
        {locked ? (
          <Link className={menuIconClass} />
        ) : (
          <Unlink className={menuIconClass} />
        )}
      </button>
    </>
  );
}

function ChipSelect({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn(chip, className)}>
          <span className="max-w-[7.5rem] truncate">{label}</span>
          <ChevronDown className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="center"
        sideOffset={8}
        className={menuPanel}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TextBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fill, setFill] = useState("#171717");
  const [stroke, setStroke] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(0);
  const [fontFamily, setFontFamily] = useState("Inter");
  const [fontWeight, setFontWeight] = useState("400");
  const [fontSize, setFontSize] = useState(48);
  const [align, setAlign] = useState<TextAlign>("left");
  const [lineHeight, setLineHeight] = useState(1.16);
  const [charSpacing, setCharSpacing] = useState(0);
  const [underline, setUnderline] = useState(false);
  const [linethrough, setLinethrough] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [strokeOpen, setStrokeOpen] = useState(false);

  useEffect(() => {
    if (selectionKind !== "text") return;
    const obj = manager?.getActiveObject() as FabricObject & {
      fontFamily?: string;
      fontWeight?: string | number;
      fontSize?: number;
      textAlign?: string;
      stroke?: string;
      strokeWidth?: number;
      lineHeight?: number;
      charSpacing?: number;
      underline?: boolean;
      linethrough?: boolean;
    } | null;
    if (!obj) return;
    setFill(asCssColor(obj.fill, "#171717"));
    setStroke(asCssColor(obj.stroke, "#000000"));
    setStrokeWidth(Math.round(obj.strokeWidth ?? 0));
    setFontFamily(String(obj.fontFamily ?? "Inter").replace(/["']/g, ""));
    setFontWeight(String(obj.fontWeight ?? "400"));
    setFontSize(Math.round(obj.fontSize ?? 48));
    setLineHeight(Number(obj.lineHeight ?? 1.16));
    setCharSpacing(Math.round(obj.charSpacing ?? 0));
    setUnderline(Boolean(obj.underline));
    setLinethrough(Boolean(obj.linethrough));
    const nextAlign = (obj.textAlign ?? "left") as TextAlign;
    setAlign(
      nextAlign === "center" ||
        nextAlign === "right" ||
        nextAlign === "justify"
        ? nextAlign
        : "left",
    );
  }, [manager, selectionKind]);

  const applyText = (partial: Parameters<
    NonNullable<ReturnType<typeof useInfinityManager>>["updateActiveText"]
  >[0]) => {
    manager?.updateActiveText(partial);
  };

  const AlignIcon =
    align === "center"
      ? AlignCenter
      : align === "right"
        ? AlignRight
        : align === "justify"
          ? AlignJustify
          : AlignLeft;

  const weightLabel =
    TEXT_WEIGHTS.find((w) => w.value === fontWeight)?.labelKey ??
    "weightRegular";

  const isBold = Number(fontWeight) >= 600;

  const toggleBold = () => {
    const next = isBold ? "400" : "700";
    setFontWeight(next);
    applyText({ fontWeight: next });
  };

  const transformCase = (mode: "upper" | "lower" | "title") => {
    const obj = manager?.getActiveObject() as FabricObject & {
      text?: string;
    } | null;
    if (!obj || typeof obj.text !== "string") return;
    const next =
      mode === "upper"
        ? obj.text.toUpperCase()
        : mode === "lower"
          ? obj.text.toLowerCase()
          : obj.text.replace(/\S+/g, (word) => {
              const lower = word.toLocaleLowerCase();
              return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
            });
    obj.set({ text: next });
    manager?.canvas.requestRenderAll();
    manager?.commit();
  };

  const BULLET_RE = /^\s*[•\-–—]\s+/;
  const ORDERED_RE = /^\s*\d+[.)]\s+/;

  const applyList = (mode: "bullet" | "ordered") => {
    const obj = manager?.getActiveObject() as FabricObject & {
      text?: string;
    } | null;
    if (!obj || typeof obj.text !== "string") return;
    const lines = obj.text.split("\n");
    const marker = mode === "bullet" ? BULLET_RE : ORDERED_RE;
    const allMarked =
      lines.length > 0 &&
      lines.every((line) => !line.trim() || marker.test(line));

    let order = 0;
    const next = lines
      .map((line) => {
        const stripped = line.replace(BULLET_RE, "").replace(ORDERED_RE, "");
        if (!stripped.trim()) return stripped;
        if (allMarked) return stripped;
        if (mode === "bullet") return `• ${stripped}`;
        order += 1;
        return `${order}. ${stripped}`;
      })
      .join("\n");

    obj.set({ text: next });
    manager?.canvas.requestRenderAll();
    manager?.commit();
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <ColorPicker
          compact
          value={fill}
          onChange={(color) => {
            setFill(color);
            applyText({ fill: color });
          }}
          title={t("fill")}
          className={colorSwatch}
        />

        <Popover open={strokeOpen} onOpenChange={setStrokeOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(chipIcon, strokeOpen && chipIconActive)}
              aria-label={t("stroke")}
            >
              <span
                className="size-4 rounded-full border-2 border-foreground"
                style={{ borderColor: strokeWidth > 0 ? stroke : undefined }}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="center"
            sideOffset={10}
            className="w-[260px] rounded-2xl border-0 p-0 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border/40 px-3.5 py-3">
              <p className="text-[14px] font-normal text-foreground">
                {t("stroke")}
              </p>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="rounded-md"
                aria-label="Close"
                onClick={() => setStrokeOpen(false)}
              >
                <X className="size-4 stroke-[1.5]" />
              </Button>
            </div>
            <div className="space-y-3 p-3.5">
              <div className="flex items-center gap-2">
                <label className={cn(chip, "flex-1 gap-2")}>
                  <Equal className="size-4 stroke-[1.5] text-muted-foreground" />
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={strokeWidth}
                    aria-label={t("stroke")}
                    onChange={(e) => {
                      const next = Math.max(0, Number(e.target.value) || 0);
                      setStrokeWidth(next);
                      applyText({
                        strokeWidth: next,
                        stroke: next > 0 ? stroke : "",
                      });
                    }}
                    className="w-10 bg-transparent tabular-nums outline-none"
                  />
                  <span className="text-muted-foreground">px</span>
                </label>
              </div>
              <ColorPicker
                value={stroke}
                onChange={(color) => {
                  setStroke(color);
                  const width = strokeWidth > 0 ? strokeWidth : 1;
                  setStrokeWidth(width);
                  applyText({ stroke: color, strokeWidth: width });
                }}
                title={t("stroke")}
              />
            </div>
          </PopoverContent>
        </Popover>

        <span className={divider} aria-hidden />

        <FontSelect
          compact
          value={fontFamily}
          onChange={(family) => {
            setFontFamily(family);
            applyText({ fontFamily: family });
          }}
          className={fontSelectChip}
        />

        <ChipSelect label={t(weightLabel)}>
          {TEXT_WEIGHTS.map((weight) => (
            <DropdownMenuItem
              key={weight.value}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              onSelect={() => {
                setFontWeight(weight.value);
                applyText({ fontWeight: weight.value });
              }}
            >
              {t(weight.labelKey)}
            </DropdownMenuItem>
          ))}
        </ChipSelect>

        <ChipSelect label={fontSize} className="min-w-[3.5rem] justify-center">
          {TEXT_SIZES.map((size) => (
            <DropdownMenuItem
              key={size}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal tabular-nums"
              onSelect={() => {
                setFontSize(size);
                applyText({ fontSize: size });
              }}
            >
              {size}
            </DropdownMenuItem>
          ))}
        </ChipSelect>

        <span className={divider} aria-hidden />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={chip} aria-label={t("align")}>
              <AlignIcon className="size-4 stroke-[1.5]" />
              <ChevronDown className="size-3.5 stroke-[1.5] text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="center"
            sideOffset={8}
            className={menuPanel}
          >
            {(
              [
                ["left", AlignLeft, "alignLeft"],
                ["center", AlignCenter, "alignCenter"],
                ["right", AlignRight, "alignRight"],
                ["justify", AlignJustify, "alignJustify"],
              ] as const
            ).map(([value, Icon, labelKey]) => (
              <DropdownMenuItem
                key={value}
                className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
                onSelect={() => {
                  setAlign(value);
                  applyText({ textAlign: value });
                }}
              >
                <Icon className={menuIconClass} />
                {t(labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(chipIcon, settingsOpen && chipIconActive)}
              aria-label={t("textSettings")}
              aria-pressed={settingsOpen}
            >
              <Sliders className={menuIconClass} />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="center"
            sideOffset={10}
            className="w-[280px] rounded-2xl border-0 p-2.5 shadow-sm"
          >
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <label className={cn(chip, "min-w-0 flex-1 gap-2")}>
                  <span className="text-muted-foreground">↕</span>
                  <input
                    type="number"
                    step={0.05}
                    min={0.8}
                    max={3}
                    value={Number(lineHeight.toFixed(2))}
                    aria-label={t("lineHeight")}
                    onChange={(e) => {
                      const next = Math.min(
                        3,
                        Math.max(0.8, Number(e.target.value) || 1.16),
                      );
                      setLineHeight(next);
                      applyText({ lineHeight: next });
                    }}
                    className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
                  />
                </label>
                <label className={cn(chip, "min-w-0 flex-1 gap-2")}>
                  <span className="text-muted-foreground">↔</span>
                  <input
                    type="number"
                    value={charSpacing}
                    aria-label={t("letterSpacing")}
                    onChange={(e) => {
                      const next = Number(e.target.value) || 0;
                      setCharSpacing(next);
                      applyText({ charSpacing: next });
                    }}
                    className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <div className={cn(chip, "flex-1 justify-center gap-0.5 px-1")}>
                  <button
                    type="button"
                    className={cn(chipIcon, "size-8", isBold && chipIconActive)}
                    aria-pressed={isBold}
                    aria-label={t("bold")}
                    onClick={toggleBold}
                  >
                    <Bold className="size-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    className={cn(
                      chipIcon,
                      "size-8",
                      underline && chipIconActive,
                    )}
                    aria-pressed={underline}
                    aria-label={t("underline")}
                    onClick={() => {
                      const next = !underline;
                      setUnderline(next);
                      applyText({ underline: next });
                    }}
                  >
                    <Underline className="size-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    className={cn(
                      chipIcon,
                      "size-8",
                      linethrough && chipIconActive,
                    )}
                    aria-pressed={linethrough}
                    aria-label={t("strikethrough")}
                    onClick={() => {
                      const next = !linethrough;
                      setLinethrough(next);
                      applyText({ linethrough: next });
                    }}
                  >
                    <Strikethrough className="size-4 stroke-[1.5]" />
                  </button>
                </div>
                <div className={cn(chip, "flex-1 justify-center gap-0.5 px-1")}>
                  <button
                    type="button"
                    className={cn(chipIcon, "size-8")}
                    aria-label={t("listOrdered")}
                    onClick={() => applyList("ordered")}
                  >
                    <ListOrdered className="size-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    className={cn(chipIcon, "size-8")}
                    aria-label={t("list")}
                    onClick={() => applyList("bullet")}
                  >
                    <List className="size-4 stroke-[1.5]" />
                  </button>
                </div>
              </div>

              <div className={cn(chip, "justify-center gap-0.5 px-1")}>
                <button
                  type="button"
                  className={cn(chipIcon, "size-8")}
                  aria-label={t("caseTitle")}
                  onClick={() => transformCase("title")}
                >
                  <CaseSensitive className="size-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  className={cn(chipIcon, "size-8")}
                  aria-label={t("caseUpper")}
                  onClick={() => transformCase("upper")}
                >
                  <CaseUpper className="size-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  className={cn(chipIcon, "size-8")}
                  aria-label={t("caseLower")}
                  onClick={() => transformCase("lower")}
                >
                  <CaseLower className="size-4 stroke-[1.5]" />
                </button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <span className={divider} aria-hidden />

        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />

        <button
          type="button"
          className={chipIcon}
          aria-label={t("export")}
          onClick={() => manager?.exportActiveObject("text.png")}
        >
          <Download className={menuIconClass} />
        </button>
      </div>
    </FloatingAboveSelection>
  );
}

const IMAGE_FX_PRESETS: ImageFxPreset[] = [
  "none",
  "grayscale",
  "sepia",
  "vintage",
  "polaroid",
];

function fxIsActive(fx: ObjectFxState) {
  return (
    fx.preset !== "none" ||
    fx.blur > 0 ||
    fx.vignette > 0 ||
    fx.brightness !== 0 ||
    fx.contrast !== 0 ||
    fx.saturation !== 0
  );
}

/** Shared effects / blur / vignette controls for images, frames and figures. */
function ObjectFxMenu({ trigger = "sliders" }: { trigger?: "more" | "sliders" }) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fx, setFx] = useState<ObjectFxState>(DEFAULT_OBJECT_FX);

  useEffect(() => {
    if (
      selectionKind !== "image" &&
      selectionKind !== "frame" &&
      selectionKind !== "shape" &&
      selectionKind !== "path"
    ) {
      return;
    }
    setFx(manager?.getActiveObjectFx() ?? DEFAULT_OBJECT_FX);
  }, [manager, selectionKind]);

  const TriggerIcon = trigger === "more" ? More : Sliders;
  const active = fxIsActive(fx);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(chipIcon, active && chipIconActive)}
          aria-label={t("effects")}
        >
          <TriggerIcon className={menuIconClass} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={menuPanel}>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
            <Sparkles className={menuIconClass} />
            {t("effects")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            className="w-72 space-y-3 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
          >
            <div className="flex flex-wrap gap-1">
              {IMAGE_FX_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-[12px] font-normal transition-colors",
                    fx.preset === preset
                      ? "bg-muted/60 text-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                  onClick={() => {
                    setFx((prev) => ({ ...prev, preset }));
                    void manager?.setActiveObjectFx({ preset });
                  }}
                >
                  {t(`fxPreset.${preset}`)}
                </button>
              ))}
            </div>
            <PillSlider
              label={t("brightness")}
              value={fx.brightness}
              min={-100}
              max={100}
              onValueChange={(brightness) =>
                setFx((prev) => ({ ...prev, brightness }))
              }
              onValueCommit={(brightness) =>
                void manager?.setActiveObjectFx({ brightness })
              }
            />
            <PillSlider
              label={t("contrast")}
              value={fx.contrast}
              min={-100}
              max={100}
              onValueChange={(contrast) =>
                setFx((prev) => ({ ...prev, contrast }))
              }
              onValueCommit={(contrast) =>
                void manager?.setActiveObjectFx({ contrast })
              }
            />
            <PillSlider
              label={t("saturation")}
              value={fx.saturation}
              min={-100}
              max={100}
              onValueChange={(saturation) =>
                setFx((prev) => ({ ...prev, saturation }))
              }
              onValueCommit={(saturation) =>
                void manager?.setActiveObjectFx({ saturation })
              }
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
            <CloudFog className={menuIconClass} />
            {t("blur")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
          >
            <PillSlider
              label={t("blur")}
              value={fx.blur}
              min={0}
              max={100}
              suffix="%"
              onValueChange={(blur) => setFx((prev) => ({ ...prev, blur }))}
              onValueCommit={(blur) => void manager?.setActiveObjectFx({ blur })}
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
            <CircleDashed className={menuIconClass} />
            {t("vignette")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
          >
            <PillSlider
              label={t("vignette")}
              value={fx.vignette}
              min={0}
              max={100}
              suffix="%"
              onValueChange={(vignette) =>
                setFx((prev) => ({ ...prev, vignette }))
              }
              onValueCommit={(vignette) =>
                void manager?.setActiveObjectFx({ vignette })
              }
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MediaBar() {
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

const MORE_CROP_BADGE_KEY = LocalStorageKey.imageMoreCropSeen;

function ImageBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [width, setWidth] = useState(100);
  const [height, setHeight] = useState(100);
  const [locked, setLocked] = useState(true);
  const [ratio, setRatio] = useState(1);
  const [fx, setFx] = useState<ImageFxState>(DEFAULT_IMAGE_FX);
  const [busy, setBusy] = useState<
    null | "removeBg" | "enhance" | "magicLayer"
  >(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [moreBadge, setMoreBadge] = useState(false);

  useEffect(() => {
    try {
      setMoreBadge(localStorage.getItem(MORE_CROP_BADGE_KEY) !== "1");
    } catch {
      setMoreBadge(true);
    }
  }, []);

  useEffect(() => {
    if (selectionKind !== "image") return;
    const obj = manager?.getActiveObject();
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1);
    setHeight(h || 1);
    setRatio((w || 1) / Math.max(1, h || 1));
    setFx(manager?.getActiveImageFx() ?? DEFAULT_IMAGE_FX);
  }, [manager, selectionKind]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    manager?.updateActiveObjectSize(w, h);
  };

  const runTool = async (kind: "removeBg" | "enhance" | "magicLayer") => {
    if (!manager || busy) return;
    const dataUrl = manager.captureActiveImageDataUrl();
    if (!dataUrl) {
      toast.error(t("toolFailed"));
      return;
    }

    setBusy(kind);
    const loadingId = toast.loading(
      kind === "removeBg"
        ? t("removingBg")
        : kind === "enhance"
          ? t("enhancing")
          : t("splittingLayers"),
    );
    try {
      if (kind === "removeBg") {
        const result = await removeBackgroundAction({ dataUrl });
        if (!result.success) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        const ok = await manager.replaceActiveImageFromUrl(result.dataUrl);
        if (!ok) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        toast.success(t("removeBg"), { id: loadingId });
        return;
      }

      if (kind === "enhance") {
        const result = await upscaleImageAction({ dataUrl, scale: 2 });
        if (!result.success) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        const ok = await manager.replaceActiveImageFromUrl(result.dataUrl);
        if (!ok) {
          toast.error(t("toolFailed"), { id: loadingId });
          return;
        }
        toast.success(t("enhance"), { id: loadingId });
        return;
      }

      const result = await magicLayerAction({ dataUrl });
      if (!result.success) {
        toast.error(t("toolFailed"), { id: loadingId });
        return;
      }
      const ok = await manager.replaceActiveImageWithLayers({
        sourceWidth: result.width,
        sourceHeight: result.height,
        layers: result.layers,
      });
      if (!ok) {
        toast.error(t("toolFailed"), { id: loadingId });
        return;
      }
      toast.success(t("magicLayer"), { id: loadingId });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("toolFailed"),
        { id: loadingId },
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <SizeFields
          width={width}
          height={height}
          locked={locked}
          onWidth={(next) => {
            if (locked) commitSize(next, next / ratio);
            else commitSize(next, height);
          }}
          onHeight={(next) => {
            if (locked) commitSize(next * ratio, next);
            else commitSize(width, next);
          }}
          onToggleLock={() => {
            setLocked((v) => !v);
            setRatio(width / Math.max(1, height));
          }}
        />
        <span className={divider} aria-hidden />
        <button
          type="button"
          className={chip}
          aria-label={t("enhance")}
          disabled={busy !== null}
          onClick={() => void runTool("enhance")}
        >
          {busy === "enhance" ? (
            <Loader2 className={cn(menuIconClass, "animate-spin")} />
          ) : (
            <ImageUpscale className={menuIconClass} />
          )}
          {t("enhance")}
        </button>
        <button
          type="button"
          className={chip}
          aria-label={t("removeBg")}
          disabled={busy !== null}
          onClick={() => void runTool("removeBg")}
        >
          {busy === "removeBg" ? (
            <Loader2 className={cn(menuIconClass, "animate-spin")} />
          ) : (
            <SquareUser className={menuIconClass} />
          )}
          {t("removeBg")}
        </button>
        <button
          type="button"
          className={chip}
          aria-label={t("magicLayer")}
          disabled={busy !== null}
          onClick={() => void runTool("magicLayer")}
        >
          {busy === "magicLayer" ? (
            <Loader2 className={cn(menuIconClass, "animate-spin")} />
          ) : (
            <Layers2 className={menuIconClass} />
          )}
          {t("magicLayer")}
        </button>
        <span className={divider} aria-hidden />
        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />
        <button
          type="button"
          className={chipIcon}
          aria-label={t("replacePhoto")}
          disabled={busy !== null}
          onClick={() => requestReplacePhoto()}
        >
          <Replace className={menuIconClass} />
        </button>
        <button
          type="button"
          className={chipIcon}
          aria-label={t("export")}
          disabled={busy !== null}
          onClick={() => manager?.exportActiveObject("image.png")}
        >
          <Download className={menuIconClass} />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                chipIcon,
                "relative",
                (fx.preset !== "none" ||
                  fx.blur > 0 ||
                  fx.vignette > 0 ||
                  fx.brightness !== 0 ||
                  fx.contrast !== 0 ||
                  fx.saturation !== 0) &&
                  chipIconActive,
              )}
              aria-label={t("options")}
              disabled={busy !== null}
            >
              <More className={menuIconClass} />
              {moreBadge ? (
                <span
                  aria-hidden
                  className="absolute top-1 right-1 size-1.5 rounded-full bg-red-500"
                />
              ) : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={menuPanel}>
            <DropdownMenuItem
              className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              disabled={busy !== null}
              onSelect={() => {
                const dataUrl = manager?.captureActiveImageDataUrl() ?? null;
                if (!dataUrl) {
                  toast.error(t("toolFailed"));
                  return;
                }
                setCropSource(dataUrl);
                setCropOpen(true);
                setMoreBadge(false);
                try {
                  localStorage.setItem(MORE_CROP_BADGE_KEY, "1");
                } catch {
                  /* ignore */
                }
              }}
            >
              <Crop className={menuIconClass} />
              {t("crop")}
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
                <Sparkles className={menuIconClass} />
                {t("effects")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-72 space-y-3 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
              >
                <div className="flex flex-wrap gap-1">
                  {IMAGE_FX_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={cn(
                        "rounded-md px-2.5 py-1.5 text-[12px] font-normal transition-colors",
                        fx.preset === preset
                          ? "bg-muted/60 text-foreground"
                          : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      )}
                      onClick={() => {
                        setFx((prev) => ({ ...prev, preset }));
                        void manager?.setActiveImageFx({ preset });
                      }}
                    >
                      {t(`fxPreset.${preset}`)}
                    </button>
                  ))}
                </div>
                <PillSlider
                  label={t("brightness")}
                  value={fx.brightness}
                  min={-100}
                  max={100}
                  onValueChange={(brightness) =>
                    setFx((prev) => ({ ...prev, brightness }))
                  }
                  onValueCommit={(brightness) =>
                    void manager?.setActiveImageFx({ brightness })
                  }
                />
                <PillSlider
                  label={t("contrast")}
                  value={fx.contrast}
                  min={-100}
                  max={100}
                  onValueChange={(contrast) =>
                    setFx((prev) => ({ ...prev, contrast }))
                  }
                  onValueCommit={(contrast) =>
                    void manager?.setActiveImageFx({ contrast })
                  }
                />
                <PillSlider
                  label={t("saturation")}
                  value={fx.saturation}
                  min={-100}
                  max={100}
                  onValueChange={(saturation) =>
                    setFx((prev) => ({ ...prev, saturation }))
                  }
                  onValueCommit={(saturation) =>
                    void manager?.setActiveImageFx({ saturation })
                  }
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
                <CloudFog className={menuIconClass} />
                {t("blur")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
              >
                <PillSlider
                  label={t("blur")}
                  value={fx.blur}
                  min={0}
                  max={100}
                  suffix="%"
                  onValueChange={(blur) =>
                    setFx((prev) => ({ ...prev, blur }))
                  }
                  onValueCommit={(blur) =>
                    void manager?.setActiveImageFx({ blur })
                  }
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
                <CircleDashed className={menuIconClass} />
                {t("vignette")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-64 rounded-2xl border-0 bg-popover p-3 shadow-sm dark:border dark:border-border/50"
              >
                <PillSlider
                  label={t("vignette")}
                  value={fx.vignette}
                  min={0}
                  max={100}
                  suffix="%"
                  onValueChange={(vignette) =>
                    setFx((prev) => ({ ...prev, vignette }))
                  }
                  onValueCommit={(vignette) =>
                    void manager?.setActiveImageFx({ vignette })
                  }
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
        <ImageCropPanel
          open={cropOpen}
          onOpenChange={setCropOpen}
          sourceUrl={cropSource}
          initialWidth={width}
          initialHeight={height}
          onApply={async ({ dataUrl, width: nextW, height: nextH }) => {
            if (!manager) return;
            const ok = await manager.replaceActiveImageFromUrl(dataUrl, {
              fit: "stretch",
            });
            if (!ok) {
              toast.error(t("toolFailed"));
              return;
            }
            commitSize(nextW, nextH);
          }}
        />
      </div>
    </FloatingAboveSelection>
  );
}

function ShapeBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fill, setFill] = useState("#d4d4d4");
  const [stroke, setStroke] = useState("#171717");
  const [radius, setRadius] = useState(0);
  const [width, setWidth] = useState(100);
  const [height, setHeight] = useState(100);
  const [locked, setLocked] = useState(false);
  const [ratio, setRatio] = useState(1);
  const [isRect, setIsRect] = useState(true);
  const [showSize, setShowSize] = useState(true);

  useEffect(() => {
    if (selectionKind !== "shape" && selectionKind !== "path") return;
    const obj = manager?.getActiveObject() as FabricObject | null;
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1);
    setHeight(h || 1);
    setRatio((w || 1) / Math.max(1, h || 1));
    setFill(asCssColor(obj.fill, "#d4d4d4"));
    setStroke(asCssColor(obj.stroke, "#171717"));
    setIsRect(obj.type === "rect");
    setShowSize(obj.type !== "line");
    if (obj.type === "rect") {
      const rect = obj as Rect;
      setRadius(Math.round(rect.rx ?? 0));
    }
  }, [manager, selectionKind]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    manager?.updateActiveObjectSize(w, h);
  };

  const commitRadius = (next: number) => {
    const value = Math.max(0, Math.round(next));
    setRadius(value);
    manager?.updateActiveShapeStyle({ rx: value, ry: value });
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        {showSize ? (
          <ColorPicker
            compact
            value={fill}
            onChange={(color) => {
              setFill(color);
              manager?.updateActiveShapeStyle({ fill: color });
            }}
            title={t("fill")}
            className={colorSwatch}
          />
        ) : null}
        <ColorPicker
          compact
          value={stroke}
          onChange={(color) => {
            setStroke(color);
            manager?.updateActiveShapeStyle({
              stroke: color,
              strokeWidth: 2,
            });
          }}
          title={t("stroke")}
          className={colorSwatchStroke}
        />

        {isRect ? (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={chipIcon}
                aria-label={t("cornerRadius")}
              >
                <CornerUpLeft className={menuIconClass} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-auto rounded-2xl border-0 p-2 shadow-sm"
            >
              <label className={cn(chip, "gap-2")}>
                {t("cornerRadius")}
                <input
                  type="number"
                  min={0}
                  value={radius}
                  onChange={(e) => commitRadius(Number(e.target.value) || 0)}
                  className="w-14 bg-transparent tabular-nums outline-none"
                />
              </label>
            </PopoverContent>
          </Popover>
        ) : null}

        {showSize ? (
          <>
            <span className={divider} aria-hidden />
            <SizeFields
              width={width}
              height={height}
              locked={locked}
              onWidth={(next) => {
                if (locked) commitSize(next, next / ratio);
                else commitSize(next, height);
              }}
              onHeight={(next) => {
                if (locked) commitSize(next * ratio, next);
                else commitSize(width, next);
              }}
              onToggleLock={() => {
                setLocked((v) => !v);
                setRatio(width / Math.max(1, height));
              }}
            />
          </>
        ) : null}

        <span className={divider} aria-hidden />

        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />

        <button
          type="button"
          className={chipIcon}
          aria-label={t("export")}
          onClick={() => manager?.exportActiveObject("object.png")}
        >
          <Download className={menuIconClass} />
        </button>

        <ObjectFxMenu />
      </div>
    </FloatingAboveSelection>
  );
}

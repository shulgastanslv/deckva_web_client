"use client";

import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { PillSlider } from "@/components/ui/pill-slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import {
  sidebarFloatShell,
  sidebarSelectTrigger,
} from "@/components/canvas/sidebar/sidebar-ui";
import { AlignLeftIcon as AlignLeft } from "@/components/icons/align-left";
import { AlignCenterIcon as AlignCenter } from "@/components/icons/align-center";
import { AlignRightIcon as AlignRight } from "@/components/icons/align-right";
import { AlignJustifyIcon as AlignJustify } from "@/components/icons/align-justify";
import { BoldIcon as Bold } from "@/components/icons/bold";
import { ItalicIcon as Italic } from "@/components/icons/italic";
import { UnderlineIcon as Underline } from "@/components/icons/underline";
import { UnfoldHorizontalIcon as AlignHorizontalDistributeCenter } from "@/components/icons/unfold-horizontal";
import { UnfoldVerticalIcon as AlignVerticalDistributeCenter } from "@/components/icons/unfold-vertical";
import { AlignStartHorizontalIcon as AlignHorizontalJustifyStart } from "@/components/icons/align-start-horizontal";
import { AlignCenterHorizontalIcon as AlignHorizontalJustifyCenter } from "@/components/icons/align-center-horizontal";
import { AlignEndHorizontalIcon as AlignHorizontalJustifyEnd } from "@/components/icons/align-end-horizontal";
import { AlignStartVerticalIcon as AlignVerticalJustifyStart } from "@/components/icons/align-start-vertical";
import { AlignCenterVerticalIcon as AlignVerticalJustifyCenter } from "@/components/icons/align-center-vertical";
import { AlignEndVerticalIcon as AlignVerticalJustifyEnd } from "@/components/icons/align-end-vertical";
import { UnfoldHorizontalIcon as AlignHorizontalSpaceBetween } from "@/components/icons/unfold-horizontal";
import { UnfoldVerticalIcon as AlignVerticalSpaceBetween } from "@/components/icons/unfold-vertical";
import { PanelRightCloseIcon as PanelRightClose } from "@/components/icons/panel-right-close";
import { PanelRightOpenIcon as PanelRightOpen } from "@/components/icons/panel-right-open";
import { UploadIcon as Upload } from "@/components/icons/upload";
import { CropIcon as Crop } from "@/components/icons/crop";
import { LayersIcon as Layers2 } from "@/components/icons/layers";
import { WandIcon as WandSparkles } from "@/components/icons/wand";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { LockIcon as Lock } from "@/components/icons/lock";
import { UnlockIcon as Unlock } from "@/components/icons/unlock";
import { ListIcon as List } from "@/components/icons/list";
import { ListOrderedIcon as ListOrdered } from "@/components/icons/list-ordered";
import { ScanSearchIcon as ScanSearch } from "@/components/icons/scan-search";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { ClipboardIcon as ClipboardPaste } from "@/components/icons/clipboard";
import { ArrowUpLeftIcon as ArrowBendUpLeftIcon } from "@/components/icons/arrow-up-left";
import { ArrowDownLeftIcon as ArrowBendDownLeftIcon } from "@/components/icons/arrow-down-left";
import { ArrowUpRightIcon as ArrowBendUpRightIcon } from "@/components/icons/arrow-up-right";
import { CopyMinusIcon } from "@/components/icons/copy-minus";
import { useSelectedObject } from "@/hooks/use-selected-object";
import {
  FabricImage,
  type FabricObject,
  type FabricText,
  type Group,
  Rect,
  Shadow as FabricShadow,
} from "fabric";
import { useCanvasManager } from "@/context/canvas-manager";
import { ImageCropDialog } from "@/components/canvas/image-crop-dialog";
import { ImageToolStage } from "@/components/canvas/image-tool-stage";
import { useImageTools } from "@/components/canvas/use-image-tools";
import { getActiveImageSource } from "@/lib/image/apply-deckva-tools";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import { replaceImageCover } from "@/lib/canvas/image-cover";
import { canFillShape } from "@/lib/canvas/objects";
import { iconFill } from "@/lib/canvas/recolor-icon";
import { FontSelect } from "@/components/canvas/font-select";
import {
  BringForwardIcon,
  SendBackwardIcon,
} from "@/components/canvas/layer-order-icons";
import type { UpscaleScale } from "@/actions/image-tools";
import { cn } from "@/lib/utils";
import { controlH } from "@/components/ui/control";
import {
  loadGoogleFont,
  normalizeFontFamily,
} from "@/lib/fonts/google-fonts";
import { alignSelected, type ObjectAlign } from "@/lib/canvas/align";
import {
  applyTextStyleToSlide,
  PALETTE_SLOTS,
  paletteSlot,
  TEXT_STYLES,
  textStyleId,
  type TextStyleDef,
  type TextStyleId,
} from "@/lib/canvas/document";
import { applyStyleOnCanvas, paintSlotOnCanvas, refreshCanvasFonts, relayoutText } from "@/lib/canvas/paint-live";
import { applyCarouselFont } from "@/lib/canvas/apply-carousel-font";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import { useCanvasStore } from "@/store/useCanvasStore";
import { canUngroup, groupSelection, ungroupSelection } from "@/lib/canvas/group";
import {
  copyStyleFromSelection,
  hasCopiedStyle,
  pasteObjectStyle,
  subscribeCopiedStyle,
} from "@/lib/canvas/style-clipboard";
import {
  applyMask,
  BLEND_MODES,
  gradientStops,
  linearGradient,
  maskKind,
  refreshMask,
  type MaskKind,
} from "@/lib/canvas/object-appearance";
import { applyList, applySelectionStyle, writeFormattedText, type ListKind } from "@/lib/canvas/text-format";
import type { TextStyles } from "@/lib/canvas/text-flow";
import {
  applyParagraphFit,
  clampTextContent,
  refactorText,
  TEXT_CONTENT_MAX,
  type TextRefactorKind,
} from "@/lib/canvas/text-refactor";
import { isTextbox, setTextResizeMode } from "@/lib/canvas/text-fit";
import { isObjectOutOfBounds } from "@/lib/canvas/auto-flow";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InspectorAssets } from "@/components/canvas/inspector-assets";
import { ObjectTransformPanel } from "@/components/canvas/object-transform-panel";
import { FiltersControls } from "@/components/canvas/filters-controls";
import { EditorPanelActions } from "@/components/canvas/editor-panel-actions";
import { TextRefactorMenu } from "@/components/canvas/text-refactor-menu";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { isCodeBlock } from "@/lib/canvas/code-block";

type TextAlign = "left" | "center" | "right" | "justify";

interface RightSidebarProps {
  isRightCollapsed: boolean;
  setIsRightCollapsed: (v: boolean) => void;
  onPreview?: () => void;
  onPhonePreview?: () => void;
}

interface InspectedProperties {
  type: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  padding: number;
  angle: number;
  width: number;
  height: number;
  rx?: number;
  src?: string;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  lineHeight?: number;
  textAlign?: TextAlign;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  charSpacing?: number;
  backgroundColor?: string;
  isLocked?: boolean;
  blendMode?: string;
  mask?: MaskKind;
  gradientFrom?: string | null;
  gradientTo?: string | null;
  hasShadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
}

/** Shared shell for inspector fields — muted soft rect. */
const fieldShell = `flex ${controlH} items-center rounded-md bg-muted/40`;

const btnRound = "rounded-md";

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[13px] font-medium text-muted-foreground">
      {children}
    </span>
  );
}

function BlendSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const resolved = BLEND_MODES.some((mode) => mode.id === value)
    ? value
    : "source-over";

  return (
    <Select value={resolved} onValueChange={onChange}>
      <SelectTrigger className={cn(sidebarSelectTrigger, "w-full")} aria-label="Blend">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="rounded-2xl p-1.5">
        {BLEND_MODES.map((mode) => (
          <SelectItem
            key={mode.id}
            value={mode.id}
            className="rounded-md py-2.5 pl-3.5 pr-10 text-[13px] font-normal focus:bg-muted/50"
          >
            {mode.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ArrangeChip({
  children,
  onClick,
  disabled,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}) {
  const button = (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-center gap-1.5 rounded-md bg-muted/40 px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-35",
        controlH,
      )}
    >
      {children}
    </button>
  );
  if (!title) return button;
  return (
    <SidebarTip label={title} className="w-full">
      {button}
    </SidebarTip>
  );
}

function ArrangeIconChip({
  icon: Icon,
  onClick,
  title,
}: {
  icon: React.ElementType;
  onClick: () => void;
  title: string;
}) {
  return (
    <SidebarTip label={title} className="min-w-0 flex-1">
      <button
        type="button"
        aria-label={title}
        onClick={onClick}
        className={cn(
          "flex h-full w-full items-center justify-center rounded-md bg-muted/40 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
          controlH,
        )}
      >
        <Icon className="size-5" />
      </button>
    </SidebarTip>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: ReadonlyArray<{ id: T; label?: string; icon?: React.ElementType; title?: string }>;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex rounded-md bg-muted/40 p-0.5",
        controlH,
        className,
      )}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.id;
        const label = opt.title ?? opt.label ?? opt.id;
        return (
          <SidebarTip key={opt.id} label={label} className="h-full min-w-0 flex-1">
            <button
              type="button"
              aria-label={label}
              onClick={() => onChange(opt.id)}
              className={cn(
                "flex h-full w-full items-center justify-center gap-1.5 rounded-md text-[13px] font-normal transition-colors",
                active
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {Icon ? <Icon className="size-5" /> : null}
              {opt.label ? <span>{opt.label}</span> : null}
            </button>
          </SidebarTip>
        );
      })}
    </div>
  );
}

function ToolCluster({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-0.5 rounded-md bg-muted/40 p-0.5",
        controlH,
        className,
      )}
    >
      {children}
    </div>
  );
}

function clampNumber(value: number, min?: number, max?: number): number {
  let next = value;
  if (min != null) next = Math.max(min, next);
  if (max != null) next = Math.min(max, next);
  return next;
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  decimals = 0,
  showSlider = true,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  decimals?: number;
  showSlider?: boolean;
}) {
  const formatCore = (n: number) =>
    decimals > 0 ? n.toFixed(decimals) : String(Math.round(n));
  const format = (n: number) => {
    const core = formatCore(n);
    return unit ? `${core}${unit}` : core;
  };

  const [draft, setDraft] = useState(formatCore(value));

  useEffect(() => {
    setDraft(formatCore(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync from external value only
  }, [value, decimals]);

  if (showSlider && min != null && max != null) {
    return (
      <PillSlider
        label={label}
        value={clampNumber(value, min, max)}
        onValueChange={(next) => onChange(clampNumber(next, min, max))}
        min={min}
        max={max}
        step={step}
        suffix={unit}
        formatValue={formatCore}
      />
    );
  }

  const commit = () => {
    const parsed = Number(draft.replace(",", "."));
    if (!Number.isFinite(parsed)) {
      setDraft(formatCore(value));
      return;
    }
    const next = clampNumber(parsed, min, max);
    onChange(next);
    setDraft(formatCore(next));
  };

  return (
    <div className="flex items-center justify-between gap-2">
      <FieldLabel>{label}</FieldLabel>
      <div className={`${fieldShell} w-[5.25rem] px-3`}>
        <Input
          type="text"
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="h-full flex-1 border-0 bg-transparent px-0.5 text-right text-[13px] font-normal tabular-nums shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        {unit ? (
          <span className="shrink-0 pl-0.5 text-[13px] text-muted-foreground">
            {unit}
          </span>
        ) : null}
      </div>
    </div>
  );
}


export function RightSidebar({
  isRightCollapsed,
  setIsRightCollapsed,
  onPreview,
  onPhonePreview,
}: RightSidebarProps) {
  const t = useTranslations("editor.inspector");
  const tc = useTranslations("common");
  const te = useTranslations("editor");

  const { selectedObject, updateSelected } = useSelectedObject();
  const manager = useCanvasManager();
  const copiedStyle = useSyncExternalStore(subscribeCopiedStyle, hasCopiedStyle, () => false);
  const [formValues, setFormValues] = useState<InspectedProperties | null>(
    null,
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const {
    canRun: canEnhance,
    busy: enhanceBusy,
    error: enhanceError,
    scale: enhanceScale,
    setScale: setEnhanceScale,
    develop,
    retry: retryImageTool,
    removeBackground,
    upscale,
    magicLayer,
  } = useImageTools();
  const imageToolBusy = Boolean(enhanceBusy);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const palette = useCanvasStore((s) => s.palette);
  const markedSlideIds = useCanvasStore((s) => s.markedSlideIds);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const [styleOffer, setStyleOffer] = useState<TextStyleId | null>(null);
  const [fontOffer, setFontOffer] = useState<string | null>(null);

  const toggleRightCollapsed = () => {
    setIsRightCollapsed(!isRightCollapsed);
  };

  useEffect(() => {
    setStyleOffer(null);
    if (!selectedObject) {
      setFormValues(null);
      setImageUrlInput("");
      return;
    }

    const subject =
      selectedObject.type === "activeselection"
        ? (selectedObject as FabricObject & { getObjects: () => FabricObject[] }).getObjects()[0]
        : selectedObject;
    if (!subject) {
      setFormValues(null);
      setImageUrlInput("");
      return;
    }

    const type = subject.type ?? "object";
    const icon = subject as FabricObject & { swibpIcon?: boolean };
    const painted = icon.swibpIcon ? iconFill(icon) : null;
    const rawFill = subject.fill;
    const fill = painted ?? (typeof rawFill === "string" ? rawFill : "#000000");

    const rawStroke = subject.stroke;
    const stroke = typeof rawStroke === "string" ? rawStroke : "#000000";

    const strokeWidth = subject.strokeWidth ?? 0;
    const opacity = subject.opacity ?? 1;
    const padding = subject.padding ?? 0;
    const angle = Math.round(subject.angle ?? 0);
    const width = Math.round((subject.width ?? 0) * (subject.scaleX ?? 1));
    const height = Math.round((subject.height ?? 0) * (subject.scaleY ?? 1));

    const shadow = subject.shadow as FabricShadow | null;

    const baseProps: InspectedProperties = {
      type,
      fill,
      stroke,
      strokeWidth,
      opacity,
      padding,
      angle,
      width,
      height,
      isLocked: Boolean(subject.lockMovementX && subject.lockMovementY),
      hasShadow: !!shadow,
      shadowColor: shadow?.color ?? "#00000040",
      shadowBlur: shadow?.blur ?? 12,
      shadowOffsetX: shadow?.offsetX ?? 0,
      shadowOffsetY: shadow?.offsetY ?? 8,
      blendMode: subject.globalCompositeOperation || "source-over",
      mask: maskKind(subject as FabricObject & { swibpMask?: unknown }),
    };

    const stops = gradientStops(subject.fill);
    if (stops) {
      baseProps.gradientFrom = stops[0];
      baseProps.gradientTo = stops[1];
      baseProps.fill = stops[0];
    }

    if (type === "text" || type === "i-text" || type === "textbox") {
      const textObj = subject as unknown as FabricText;
      baseProps.text = textObj.text ?? "";
      baseProps.fontFamily = normalizeFontFamily(
        typeof textObj.fontFamily === "string" ? textObj.fontFamily : undefined,
      );
      baseProps.fontSize = textObj.fontSize ?? 32;
      baseProps.lineHeight = textObj.lineHeight ?? 1.16;
      baseProps.charSpacing = textObj.charSpacing ?? 0;
      baseProps.textAlign = (textObj.textAlign as TextAlign) ?? "left";
      baseProps.isBold =
        textObj.fontWeight === "bold" || Number(textObj.fontWeight) >= 700;
      baseProps.isItalic = textObj.fontStyle === "italic";
      baseProps.isUnderline = Boolean(textObj.underline);
      baseProps.backgroundColor =
        typeof textObj.backgroundColor === "string"
          ? textObj.backgroundColor
          : "transparent";

      const family = baseProps.fontFamily;
      if (family && manager) {
        const canvas = manager.canvas;
        void loadGoogleFont(family).then(() => {
          refreshCanvasFonts(canvas);
        });
      }
    }

    if (type === "rect") {
      const rectObj = subject as unknown as Rect;
      baseProps.rx = rectObj.rx ?? 0;
    }

    if (type === "image") {
      const imgObj = subject as unknown as FabricImage;
      const currentSrc = imgObj.getSrc ? imgObj.getSrc() : "";
      baseProps.src = currentSrc;
      setImageUrlInput(currentSrc);
      baseProps.rx = (imgObj as unknown as { rx?: number }).rx ?? 0;
    }

    setFormValues(baseProps);
  }, [selectedObject]);

  const canvas = manager?.canvas;

  const updateProp = (
    key: keyof InspectedProperties,
    value: unknown,
    fabricKey: string = key,
  ) => {
    setFormValues((prev) => (prev ? { ...prev, [key]: value } : null));
    updateSelected({
      [fabricKey]: value,
    } as unknown as Partial<FabricObject>);
  };

  const groupSelected = () => {
    if (!manager || (canvas?.getActiveObjects().length ?? 0) < 2) return;
    manager.transact(() => groupSelection(manager.canvas));
  };

  const ungroupSelected = () => {
    if (!manager || !canUngroup(selectedObject)) return;
    manager.transact(() => ungroupSelection(manager.canvas));
  };

  const copyStyle = () => {
    if (!canvas) return;
    copyStyleFromSelection(canvas);
  };

  const pasteStyle = () => {
    if (!manager || !copiedStyle) return;
    manager.transact(() => pasteObjectStyle(manager.canvas));
  };

  const setMask = (kind: MaskKind) => {
    if (!manager || !canvas) return;
    const objects = canvas.getActiveObjects();
    if (objects.length === 0) return;
    for (const obj of objects) applyMask(obj, kind);
    setFormValues((prev) => (prev ? { ...prev, mask: kind } : null));
    canvas.requestRenderAll();
    manager.commit();
  };

  const setGradient = (from: string, to: string) => {
    setFormValues((prev) =>
      prev ? { ...prev, fill: from, gradientFrom: from, gradientTo: to } : null,
    );
    updateSelected({
      fill: linearGradient(from, to),
      swibpSlot: "",
    } as unknown as Partial<FabricObject>);
  };

  const clearGradient = () => {
    const solid = formValues?.gradientFrom || formValues?.fill || "#000000";
    setFormValues((prev) =>
      prev ? { ...prev, fill: solid, gradientFrom: null, gradientTo: null } : null,
    );
    updateSelected({ fill: solid } as unknown as Partial<FabricObject>);
  };

  const toggleTextStyle = (kind: "bold" | "italic" | "underline") => {
    if (!formValues) return;
    const next =
      kind === "bold"
        ? !formValues.isBold
        : kind === "italic"
          ? !formValues.isItalic
          : !formValues.isUnderline;
    const patch =
      kind === "bold"
        ? { fontWeight: next ? "bold" : "normal" }
        : kind === "italic"
          ? { fontStyle: next ? "italic" : "normal" }
          : { underline: next };
    const active = manager?.getActiveObject();
    if (active && applySelectionStyle(active, patch)) {
      refreshMask(active);
      manager?.canvas.requestRenderAll();
      manager?.commit();
      return;
    }
    if (kind === "bold") {
      setFormValues((prev) => (prev ? { ...prev, isBold: next } : null));
      updateSelected({ fontWeight: next ? "bold" : "normal" } as unknown as Partial<FabricObject>);
    } else if (kind === "italic") {
      setFormValues((prev) => (prev ? { ...prev, isItalic: next } : null));
      updateSelected({ fontStyle: next ? "italic" : "normal" } as unknown as Partial<FabricObject>);
    } else {
      updateProp("isUnderline", next, "underline");
    }
  };

  const applyTextList = (kind: ListKind) => {
    const active = manager?.getActiveObject();
    if (!active || !manager || formValues?.text == null) return;
    const styles = (active as FabricObject & { styles?: TextStyles }).styles;
    const next = applyList(formValues.text, styles, kind);
    writeFormattedText(active, next.text, next.styles);
    refreshMask(active);
    setFormValues((prev) => (prev ? { ...prev, text: next.text } : null));
    manager.canvas.requestRenderAll();
    manager.commit();
  };

  const applyTextRefactor = (kind: TextRefactorKind) => {
    const active = manager?.getActiveObject();
    if (!active || !manager || formValues?.text == null) return;

    if (kind === "paragraphs") {
      const changed = applyParagraphFit(active, canvasDimensions.width, { force: true });
      if (!changed) return;
      const nextText = (active as FabricObject & { text?: string }).text ?? formValues.text;
      refreshMask(active);
      setFormValues((prev) =>
        prev
          ? {
              ...prev,
              text: nextText,
              textAlign: "left",
            }
          : null,
      );
      manager.canvas.requestRenderAll();
      manager.commit();
      return;
    }

    const next = refactorText(formValues.text, kind);
    if (next === formValues.text) return;
    writeFormattedText(active, next, (active as FabricObject & { styles?: TextStyles }).styles);
    refreshMask(active);
    setFormValues((prev) => (prev ? { ...prev, text: next } : null));
    manager.canvas.requestRenderAll();
    manager.commit();
  };

  const updateCornerRadius = (radius: number) => {
    if (!selectedObject || !canvas) return;

    setFormValues((prev) => (prev ? { ...prev, rx: radius } : null));

    if (selectedObject.type === "rect") {
      updateSelected({
        rx: radius,
        ry: radius,
      } as unknown as Partial<FabricObject>);
    } else if (selectedObject.type === "image") {
      const img = selectedObject as FabricImage & { rx?: number; swibpMask?: string };
      img.set("rx" as keyof FabricImage, radius);
      // Corner radius wins over swibpMask when the user edits it here.
      if (radius > 0) {
        img.swibpMask = "";
        img.clipPath = new Rect({
          width: Math.max(1, img.width || 1),
          height: Math.max(1, img.height || 1),
          rx: radius,
          ry: radius,
          originX: "center",
          originY: "center",
          left: 0,
          top: 0,
        });
      } else {
        img.clipPath = undefined;
      }
      img.dirty = true;
      canvas.requestRenderAll();
      canvas.fire("object:modified");
    }
  };

  const toggleShadow = (enable: boolean) => {
    if (!canvas || !formValues) return;
    const objects = canvas.getActiveObjects();
    if (objects.length === 0) return;

    for (const obj of objects) {
      obj.set({
        shadow: enable
          ? new FabricShadow({
              color: formValues.shadowColor,
              blur: formValues.shadowBlur,
              offsetX: formValues.shadowOffsetX,
              offsetY: formValues.shadowOffsetY,
            })
          : null,
      });
    }

    setFormValues((prev) => (prev ? { ...prev, hasShadow: enable } : null));
    canvas.requestRenderAll();
    manager?.commit();
  };

  const updateShadowProp = (
    key: "shadowColor" | "shadowBlur" | "shadowOffsetX" | "shadowOffsetY",
    val: unknown,
  ) => {
    if (!canvas || !formValues) return;

    const nextValues = { ...formValues, [key]: val };
    setFormValues(nextValues);
    if (!nextValues.hasShadow) return;

    for (const obj of canvas.getActiveObjects()) {
      obj.set({
        shadow: new FabricShadow({
          color: nextValues.shadowColor,
          blur: nextValues.shadowBlur,
          offsetX: nextValues.shadowOffsetX,
          offsetY: nextValues.shadowOffsetY,
        }),
      });
    }
    canvas.requestRenderAll();
    manager?.commit();
  };

  const changeImageSource = async (newSrc: string) => {
    if (!selectedObject || selectedObject.type !== "image" || !canvas || !manager) return;

    const imgObj = selectedObject as unknown as FabricImage;
    if (typeof imgObj.setSrc !== "function") return;

    await replaceImageCover(imgObj, newSrc);
    canvas.requestRenderAll();
    manager.commit();
    setFormValues((prev) => (prev ? { ...prev, src: newSrc } : null));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const intoShape = canFillShape(selectedObject?.type);

    void fileToDataUrl(file)
      .then(async (dataUrl) => {
        if (intoShape && selectedObject && manager) {
          await manager.objects.fillFrameWithImage(selectedObject, dataUrl);
          manager.commit();
          return;
        }
        await changeImageSource(dataUrl);
        setImageUrlInput("");
      })
      .catch((err) => reportError(err, messages.errors.addImage));
    e.target.value = "";
  };

  const handleCenterH = () => {
    const active = canvas?.getActiveObject();
    if (active && manager) {
      manager.grid.centerObject(active, "horizontal");
      manager.commit();
    }
  };

  const handleCenterV = () => {
    const active = canvas?.getActiveObject();
    if (active && manager) {
      manager.grid.centerObject(active, "vertical");
      manager.commit();
    }
  };

  const handleBringForward = () => {
    const active = canvas?.getActiveObject();
    if (active && canvas) {
      canvas.bringObjectForward(active);
      canvas.requestRenderAll();
      manager?.commit();
    }
  };

  const handleSendBackwards = () => {
    const active = canvas?.getActiveObject();
    if (active && canvas) {
      canvas.sendObjectBackwards(active);
      canvas.requestRenderAll();
      manager?.commit();
    }
  };

  const handleToggleLock = () => {
    if (!canvas || !formValues) return;
    const objects = canvas.getActiveObjects();
    if (objects.length === 0) return;
    const next = !formValues.isLocked;
    setFormValues((prev) => (prev ? { ...prev, isLocked: next } : null));
    for (const obj of objects) {
      obj.set({
        lockMovementX: next,
        lockMovementY: next,
        lockRotation: next,
        lockScalingX: next,
        lockScalingY: next,
        lockSkewingX: next,
        lockSkewingY: next,
        hasControls: !next,
      });
    }
    canvas.requestRenderAll();
    manager?.commit();
  };

  const setWidth = (val: number) => {
    setFormValues((p) => (p ? { ...p, width: val } : null));
    if (!selectedObject || val <= 0) return;
    // Textbox must change `width` (and rewrap) — scaleToWidth stretches glyphs.
    if (isTextbox(selectedObject)) {
      selectedObject.set({ width: val, scaleX: 1, scaleY: 1 });
      setTextResizeMode(selectedObject, "auto-height");
      relayoutText(selectedObject);
    } else {
      selectedObject.scaleToWidth(val);
    }
    canvas?.requestRenderAll();
    canvas?.fire("object:modified");
  };

  const setHeight = (val: number) => {
    setFormValues((p) => (p ? { ...p, height: val } : null));
    if (!selectedObject || val <= 0) return;
    // Textbox height always hugs wrapped lines — never scaleY-stretch.
    if (isTextbox(selectedObject)) {
      relayoutText(selectedObject);
      setFormValues((p) =>
        p ? { ...p, height: selectedObject.height ?? val } : null,
      );
    } else {
      selectedObject.scaleToHeight(val);
    }
    canvas?.requestRenderAll();
    canvas?.fire("object:modified");
  };

  const boundStyle = textStyleId(
    (selectedObject as { swibpStyle?: unknown } | null)?.swibpStyle,
  );
  const boundSlot = paletteSlot(
    (selectedObject as { swibpSlot?: unknown } | null)?.swibpSlot,
  );
  const selectedCount = manager?.canvas.getActiveObjects().length ?? 0;
  const isMulti = selectedCount >= 2;
  const sharedText =
    isMulti &&
    (canvas?.getActiveObjects() ?? []).every(
      (obj) => obj.type === "text" || obj.type === "i-text" || obj.type === "textbox",
    );

  const noteStyleEdit = () => {
    if (boundStyle) setStyleOffer(boundStyle);
  };

  const applyStyleToSlides = (ids: number[] | null) => {
    if (!manager || !boundStyle) return;
    const active = manager.getActiveObject() as FabricObject & {
      fontFamily?: string;
      fontSize?: number;
      fontWeight?: string | number;
      lineHeight?: number;
    };
    if (!active) return;
    if (ids && ids.length === 0) return;
    const next: TextStyleDef = {
      fontFamily: typeof active.fontFamily === "string" ? active.fontFamily : "Inter",
      fontSize: typeof active.fontSize === "number" ? active.fontSize : 32,
      fontWeight: String(active.fontWeight ?? "400"),
      lineHeight: typeof active.lineHeight === "number" ? active.lineHeight : 1.16,
    };
    const store = useCanvasStore.getState();
    if (!ids) store.setTextStyle(boundStyle, next);
    const chosen = ids ? new Set(ids) : null;
    const touched = store.slides
      .filter((slide) => !chosen || chosen.has(slide.id))
      .map((slide) => slide.id);
    store.setSlides(
      store.slides.map((slide) =>
        !chosen || chosen.has(slide.id)
          ? {
              ...slide,
              canvasJSON: applyTextStyleToSlide(slide.canvasJSON, boundStyle, next),
              thumbnail: slide.id === store.currentSlideId ? slide.thumbnail : null,
            }
          : slide,
      ),
    );
    if (!chosen || chosen.has(store.currentSlideId)) {
      applyStyleOnCanvas(manager.canvas, boundStyle, next);
      manager.commit();
    }
    store.setDirty(true);
    scheduleSlideThumbnailHydration(touched);
    setStyleOffer(null);
  };

  const applyStyleToCarousel = () => applyStyleToSlides(null);

  const assignFillSlot = (slot: (typeof PALETTE_SLOTS)[number]["id"]) => {
    const color = palette[slot];
    setFormValues((prev) =>
      prev ? { ...prev, fill: color, gradientFrom: null, gradientTo: null } : null,
    );
    updateSelected({ fill: color, swibpSlot: slot } as unknown as Partial<FabricObject>);
  };

  const alignSelection = (mode: ObjectAlign) => {
    if (!manager) return;
    alignSelected(manager.canvas, mode);
    manager.commit();
  };

  const isText =
    formValues?.type === "text" ||
    formValues?.type === "i-text" ||
    formValues?.type === "textbox";

  const [cropSrc, setCropSrc] = useState<string | null>(null);

  const isRect = formValues?.type === "rect";
  const isImage = formValues?.type === "image";
  const codeGroup =
    selectedObject && isCodeBlock(selectedObject)
      ? (selectedObject as Group)
      : null;
  const isCode = Boolean(codeGroup);
  const canHaveRadius = isRect || isImage;
  const canImportImage = canFillShape(formValues?.type);

  const typeLabel: Record<string, string> = {
    rect: te("elements.rectangle"),
    circle: te("elements.circle"),
    triangle: te("elements.triangle"),
    image: t("image"),
    text: t("text"),
    "i-text": t("text"),
    textbox: t("text"),
    path: t("shape"),
    group: isCode ? t("code") : tc("group"),
  };

  const panelTitle = isMulti
    ? t("selection")
    : formValues
      ? (typeLabel[formValues.type] ?? formValues.type)
      : t("properties");

  const textAlignOptions = (
    [
      { id: "left" as const, icon: AlignLeft, title: t("alignLeft") },
      { id: "center" as const, icon: AlignCenter, title: t("alignCenter") },
      { id: "right" as const, icon: AlignRight, title: t("alignRight") },
      { id: "justify" as const, icon: AlignJustify, title: t("justify") },
    ]
  );

  const showPanel = !isRightCollapsed;
  const showCollapsedRail = isRightCollapsed;

  return (
    <TooltipProvider delayDuration={300}>
    <div
      data-tour="editorInspector"
      className={cn(
        "relative flex h-full overflow-hidden transition-[width,opacity] duration-300 ease-out max-md:w-full",
        sidebarFloatShell,
        showPanel ? "md:w-80 md:opacity-100" : "md:w-12 md:opacity-100",
      )}
    >
      {showCollapsedRail ? (
        <aside className="hidden h-full w-12 shrink-0 flex-col items-center gap-2 bg-background py-3 md:flex">
          <SidebarTip label={t("expandPanel")} side="left">
            <Button
              variant="ghost"
              size="icon"
              className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
              onClick={toggleRightCollapsed}
              aria-label={t("expandPanel")}
            >
              <PanelRightOpen className="size-5" />
            </Button>
          </SidebarTip>
        </aside>
      ) : null}

      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-col overflow-hidden transition-[width,opacity] duration-300 ease-out max-md:w-full max-md:flex-1",
          showPanel
            ? "md:w-full md:flex-1 md:opacity-100"
            : "pointer-events-none md:w-0 md:flex-none md:opacity-0",
        )}
      >
        {/* Panel chrome: actions only — zoom / context live on the canvas bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 px-3 py-2.5">
          <EditorPanelActions
            onPreview={onPreview}
            onPhonePreview={onPhonePreview}
          />
          <SidebarTip label={t("collapsePanel")} side="bottom" className="hidden shrink-0 md:inline-flex">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
              onClick={toggleRightCollapsed}
              aria-label={t("collapsePanel")}
            >
              <PanelRightClose className="size-5" />
            </Button>
          </SidebarTip>
        </div>

        {!selectedObject ? (
          <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-2 px-3.5 py-6">
              <p className="text-[13px] font-medium text-foreground">{t("page")}</p>
              <p className="text-[13px] leading-snug text-muted-foreground">
                {t("emptyHint")}
              </p>
            </div>
          </ScrollArea>
        ) : (
          <>
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3.5">
          <div className="min-w-0 flex-1 p-2">
            <span className="block truncate text-[13px] font-semibold tracking-tight text-foreground">
              {panelTitle}
            </span>
            {isMulti ? (
              <span className="block truncate text-[11px] text-muted-foreground">
                {selectedCount} objects
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {!isMulti ? (
              <>
                <SidebarTip label={t("bringForward")} side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
                    onClick={handleBringForward}
                    aria-label={t("bringForward")}
                  >
                    <ArrowBendUpRightIcon className="size-4" />
                  </Button>
                </SidebarTip>
                <SidebarTip label={t("sendBack")} side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
                    onClick={handleSendBackwards}
                    aria-label={t("sendBack")}
                  >
                    <ArrowBendDownLeftIcon className="size-4" />
                  </Button>
                </SidebarTip>
                <SidebarTip label={t("copyStyle")} side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
                    onClick={copyStyle}
                    aria-label={t("copyStyle")}
                  >
                    <Copy className="size-4" />
                  </Button>
                </SidebarTip>
                <SidebarTip label={t("pasteStyle")} side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
                    onClick={pasteStyle}
                    disabled={!copiedStyle}
                    aria-label={t("pasteStyle")}
                  >
                    <ClipboardPaste className="size-4" />
                  </Button>
                </SidebarTip>
              </>
            ) : null}
            {formValues ? (
              <SidebarTip
                label={formValues.isLocked ? t("unlock") : t("lock")}
                side="bottom"
              >
                <Button
                  type="button"
                  variant={formValues.isLocked ? "secondary" : "ghost"}
                  size="icon"
                  className={`size-9 shrink-0 ${btnRound}`}
                  onClick={handleToggleLock}
                  aria-label={formValues.isLocked ? t("unlock") : t("lock")}
                >
                  {formValues.isLocked ? (
                    <Lock className="size-3.5" />
                  ) : (
                    <Unlock className="size-3.5" />
                  )}
                </Button>
              </SidebarTip>
            ) : null}
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          {isMulti ? (
            <div className="flex flex-col gap-3 pb-6 pt-3">
              {selectedObject && canvas && formValues ? (
                <div className="px-3.5">
                  <ObjectTransformPanel
                    object={selectedObject}
                    canvas={canvas}
                    onCommit={() => manager?.commit()}
                    onFormSync={(patch) =>
                      setFormValues((prev) => (prev ? { ...prev, ...patch } : null))
                    }
                    size={
                      formValues
                        ? {
                            width: formValues.width,
                            height: formValues.height,
                            onWidth: setWidth,
                            onHeight: setHeight,
                          }
                        : undefined
                    }
                  />
                </div>
              ) : null}
              <div className="space-y-2.5 px-3.5">
                <FieldLabel>{t("arrange")}</FieldLabel>
                <div className={cn("flex gap-1.5", controlH)}>
                  {(
                    [
                      ["left", t("alignLeft"), AlignHorizontalJustifyStart],
                      ["center", t("alignCenter"), AlignHorizontalJustifyCenter],
                      ["right", t("alignRight"), AlignHorizontalJustifyEnd],
                    ] as const
                  ).map(([mode, label, Icon]) => (
                    <ArrangeIconChip
                      key={mode}
                      icon={Icon}
                      title={label}
                      onClick={() => alignSelection(mode)}
                    />
                  ))}
                  <ArrangeIconChip
                    icon={AlignHorizontalSpaceBetween}
                    title={t("distributeX")}
                    onClick={() => alignSelection("distribute-x")}
                  />
                </div>
                <div className={cn("flex gap-1.5", controlH)}>
                  {(
                    [
                      ["top", t("alignTop"), AlignVerticalJustifyStart],
                      ["middle", t("alignMiddle"), AlignVerticalJustifyCenter],
                      ["bottom", t("alignBottom"), AlignVerticalJustifyEnd],
                    ] as const
                  ).map(([mode, label, Icon]) => (
                    <ArrangeIconChip
                      key={mode}
                      icon={Icon}
                      title={label}
                      onClick={() => alignSelection(mode)}
                    />
                  ))}
                  <ArrangeIconChip
                    icon={AlignVerticalSpaceBetween}
                    title={t("distributeY")}
                    onClick={() => alignSelection("distribute-y")}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <ArrangeChip onClick={groupSelected} title={tc("group")}>
                    {tc("group")}
                  </ArrangeChip>
                  <ArrangeChip onClick={copyStyle} title={t("copyStyle")}>
                    {tc("copy")}
                  </ArrangeChip>
                  <ArrangeChip
                    onClick={pasteStyle}
                    disabled={!copiedStyle}
                    title={t("pasteStyle")}
                  >
                    {t("paste")}
                  </ArrangeChip>
                </div>
              </div>
              {formValues && (
                <>
                  {sharedText && (
                    <CollapsibleGroup id="rs-multi-text" title={t("typography")} defaultOpen>
                      <ToolCluster>
                        <SidebarTip label={t("bold")}>
                          <Button
                            type="button"
                            variant={formValues.isBold ? "secondary" : "ghost"}
                            size="icon"
                            className={`size-9 ${btnRound}`}
                            onClick={() => toggleTextStyle("bold")}
                            aria-label={t("bold")}
                          >
                            <Bold className="size-5" />
                          </Button>
                        </SidebarTip>
                        <SidebarTip label={t("italic")}>
                          <Button
                            type="button"
                            variant={formValues.isItalic ? "secondary" : "ghost"}
                            size="icon"
                            className={`size-9 ${btnRound}`}
                            onClick={() => toggleTextStyle("italic")}
                            aria-label={t("italic")}
                          >
                            <Italic className="size-5" />
                          </Button>
                        </SidebarTip>
                        <SidebarTip label={t("underline")}>
                          <Button
                            type="button"
                            variant={formValues.isUnderline ? "secondary" : "ghost"}
                            size="icon"
                            className={`size-9 ${btnRound}`}
                            onClick={() => toggleTextStyle("underline")}
                            aria-label={t("underline")}
                          >
                            <Underline className="size-5" />
                          </Button>
                        </SidebarTip>
                        <TextRefactorMenu
                          compact
                          disabled={!formValues.text?.trim()}
                          onRefactor={applyTextRefactor}
                        />
                      </ToolCluster>
                      <FontSelect
                        value={formValues.fontFamily ?? "Inter"}
                        onChange={(family) => {
                          setFormValues((prev) => (prev ? { ...prev, fontFamily: family } : null));
                          updateSelected({ fontFamily: family } as unknown as Partial<FabricObject>);
                          if (manager) refreshCanvasFonts(manager.canvas);
                        }}
                      />
                      <NumberField
                        label={t("size")}
                        value={formValues.fontSize ?? 32}
                        onChange={(v) => updateProp("fontSize", v)}
                        min={8}
                        max={500}
                        unit="px"
                      />
                      <NumberField
                        label={t("lineHeight")}
                        value={formValues.lineHeight ?? 1.16}
                        onChange={(v) => updateProp("lineHeight", v)}
                        min={0.8}
                        max={2.5}
                        step={0.05}
                        decimals={2}
                      />
                      <Segmented
                        value={formValues.textAlign ?? "left"}
                        options={textAlignOptions}
                        onChange={(align) => updateProp("textAlign", align)}
                      />
                    </CollapsibleGroup>
                  )}
                  <CollapsibleGroup id="rs-multi-color" title={t("color")} defaultOpen>
                    <ColorPicker
                      label={t("fill")}
                      value={formValues.fill}
                      onChange={(hex) => {
                        setFormValues((prev) =>
                          prev ? { ...prev, fill: hex, gradientFrom: null, gradientTo: null } : null,
                        );
                        updateSelected({
                          fill: hex,
                          swibpSlot: "",
                        } as unknown as Partial<FabricObject>);
                      }}
                    />
                    <ColorPicker
                      label={t("stroke")}
                      value={formValues.stroke}
                      onChange={(hex) => updateProp("stroke", hex)}
                    />
                    <NumberField
                      label={t("strokeWidth")}
                      value={formValues.strokeWidth}
                      onChange={(v) => updateProp("strokeWidth", v)}
                      min={0}
                      max={40}
                      unit="px"
                    />
                  </CollapsibleGroup>
                  <CollapsibleGroup id="rs-multi-look" title={t("appearance")} defaultOpen={false}>
                    <NumberField
                      label={t("opacity")}
                      value={Math.round(formValues.opacity * 100)}
                      onChange={(v) => updateProp("opacity", v / 100)}
                      min={0}
                      max={100}
                      unit="%"
                    />
                    <div className="flex flex-col gap-1.5">
                      <FieldLabel>Blend</FieldLabel>
                      <BlendSelect
                        value={formValues.blendMode ?? "source-over"}
                        onChange={(value) =>
                          updateProp("blendMode", value, "globalCompositeOperation")
                        }
                      />
                    </div>
                    <div
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-md bg-muted/40 px-3.5",
                        controlH,
                      )}
                    >
                      <FieldLabel>Shadow</FieldLabel>
                      <SidebarTip label={t("enableShadow")}>
                        <Switch
                          checked={formValues.hasShadow}
                          onCheckedChange={toggleShadow}
                          aria-label={t("enableShadow")}
                        />
                      </SidebarTip>
                    </div>
                  </CollapsibleGroup>
                </>
              )}
            </div>
          ) : !formValues ? null : (
            <div className="flex flex-col gap-1 pb-4 pt-1">
              {selectedObject && canvas && formValues ? (
                <div className="px-3 pb-2 pt-1">
                  <ObjectTransformPanel
                    object={
                      selectedObject.type === "activeselection"
                        ? ((
                            selectedObject as FabricObject & {
                              getObjects: () => FabricObject[];
                            }
                          ).getObjects()[0] ?? selectedObject)
                        : selectedObject
                    }
                    canvas={canvas}
                    onCommit={() => manager?.commit()}
                    onFormSync={(patch) =>
                      setFormValues((prev) => (prev ? { ...prev, ...patch } : null))
                    }
                    size={{
                      width: formValues.width,
                      height: formValues.height,
                      onWidth: setWidth,
                      onHeight: setHeight,
                    }}
                  />
                </div>
              ) : null}

              {canUngroup(selectedObject) || (canImportImage && !isImage) ? (
                <div className="space-y-2 px-3 pb-2">
                  {canUngroup(selectedObject) ? (
                    <ArrangeChip
                      onClick={ungroupSelected}
                      title={isCode ? t("breakCodeBlock") : t("breakGroup")}
                    >
                      {isCode ? t("breakCodeBlock") : t("breakGroup")}
                    </ArrangeChip>
                  ) : null}

                  {canImportImage && !isImage ? (
                    <>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <SidebarTip label={t("fillWithImage")} className="w-full">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className={`w-full justify-center gap-2 text-[13px] ${btnRound}`}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="size-5" />
                          {t("fillWithImage")}
                        </Button>
                      </SidebarTip>
                    </>
                  ) : null}
                </div>
              ) : null}

              {(isImage || canImportImage) && selectedObject ? (
                <InspectorAssets
                  target={selectedObject}
                  isImage={isImage}
                  canFill={canImportImage}
                />
              ) : null}

              {isImage && (
                <CollapsibleGroup id="rs-image" title={t("image")} defaultOpen>
                  {develop ? (
                    <ImageToolStage
                      develop={develop}
                      label={develop.tool === "upscale" ? t("upscale") : t("removeBg")}
                      onRetry={() => void retryImageTool()}
                    />
                  ) : null}
                  <div className="flex gap-1.5">
                      <SidebarTip label={t("crop")} className="min-w-0 flex-1">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className={`w-full justify-center gap-2 text-[13px] ${btnRound}`}
                        onClick={() => {
                          if (!selectedObject || selectedObject.type !== "image") return;
                          try {
                            setCropSrc(getActiveImageSource(selectedObject as FabricImage));
                          } catch (err) {
                            reportError(err, messages.errors.imageTool);
                          }
                        }}
                        disabled={imageToolBusy}
                      >
                        <Crop className="size-5" />
                        {t("crop")}
                      </Button>
                      </SidebarTip>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <SidebarTip label={t("replace")} className="min-w-0 flex-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={`w-full justify-center gap-2 bg-muted/40 text-[13px] ${btnRound}`}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={imageToolBusy}
                      >
                        <Upload className="size-5" />
                        {t("replace")}
                      </Button>
                      </SidebarTip>
                    </div>

                  <div className="space-y-2">
                    <FieldLabel>{t("enhance")}</FieldLabel>
                    <SidebarTip
                      label={enhanceBusy === "remove-bg" ? t("removingBg") : t("removeBg")}
                      className="w-full"
                    >
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      className={`w-full justify-center gap-2 text-[13px] ${btnRound}`}
                      onClick={() => void removeBackground()}
                      disabled={!canEnhance}
                    >
                      {enhanceBusy === "remove-bg" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <CopyMinusIcon className="size-5" />
                      )}
                      {enhanceBusy === "remove-bg" ? t("removingBg") : t("removeBg")}
                    </Button>
                    </SidebarTip>
                    <div className="flex gap-1.5">
                      <Segmented
                        value={String(enhanceScale)}
                        options={([2, 3, 4] as UpscaleScale[]).map((value) => ({
                          id: String(value),
                          label: `${value}×`,
                        }))}
                        onChange={(id) => setEnhanceScale(Number(id) as UpscaleScale)}
                        className="flex-1"
                      />
                      <SidebarTip
                        label={
                          enhanceBusy === "upscale"
                            ? t("upscale")
                            : `${t("upscale")} ${enhanceScale}×`
                        }
                        className="shrink-0"
                      >
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={`gap-1.5 bg-muted/40 px-3 text-[13px] ${btnRound}`}
                        onClick={() => void upscale()}
                        disabled={!canEnhance}
                      >
                        {enhanceBusy === "upscale" ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <ScanSearch className="size-5" />
                        )}
                        {t("upscale")}
                      </Button>
                      </SidebarTip>
                    </div>
                    <SidebarTip
                      label={
                        enhanceBusy === "magic-layer" ? t("splittingLayers") : t("magicLayer")
                      }
                      className="w-full"
                    >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`w-full justify-center gap-2 bg-muted/40 text-[13px] ${btnRound}`}
                      onClick={() => void magicLayer()}
                      disabled={!canEnhance}
                    >
                      {enhanceBusy === "magic-layer" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Layers2 className="size-5" />
                      )}
                      {enhanceBusy === "magic-layer" ? t("splittingLayers") : t("magicLayer")}
                    </Button>
                    </SidebarTip>
                    {enhanceError ? (
                      <p className="text-[13px] leading-snug text-destructive">
                        {enhanceError}
                      </p>
                    ) : null}
                  </div>
                </CollapsibleGroup>
              )}

              {isImage ? (
                <CollapsibleGroup id="rs-filters" title={t("filters")} defaultOpen>
                  <FiltersControls />
                </CollapsibleGroup>
              ) : null}

              {isText && (
                <CollapsibleGroup id="rs-text" title={t("typography")} defaultOpen>
                  <textarea
                    rows={6}
                    maxLength={TEXT_CONTENT_MAX}
                    value={formValues.text ?? ""}
                    onChange={(e) =>
                      updateProp("text", clampTextContent(e.target.value))
                    }
                    placeholder={t("textContent")}
                    className="min-h-[140px] w-full resize-y rounded-2xl bg-muted/40 p-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "text-[12px] leading-snug tabular-nums",
                        (formValues.text ?? "").length >= TEXT_CONTENT_MAX
                          ? "text-destructive"
                          : "text-muted-foreground",
                      )}
                    >
                      {(formValues.text ?? "").length} / {TEXT_CONTENT_MAX}
                    </p>
                  </div>
                  {selectedObject &&
                  isObjectOutOfBounds(
                    selectedObject,
                    canvasDimensions.width,
                    canvasDimensions.height,
                  ) ? (
                    <SidebarTip label={t("refactorParagraphs")} className="w-full">
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full gap-1.5 rounded-md border-none bg-muted/40 text-[13px] font-medium shadow-none hover:bg-muted/60"
                      onClick={() => applyTextRefactor("paragraphs")}
                    >
                      <WandSparkles className="size-5 stroke-[1.5]" />
                      {t("refactorParagraphs")}
                    </Button>
                    </SidebarTip>
                  ) : null}

                  <div className="grid grid-cols-2 gap-1.5">
                    <ToolCluster className="w-full min-w-0 [&>*]:min-w-0 [&>*]:flex-1">
                      <SidebarTip label={t("bold")} className="h-full min-w-0 flex-1">
                      <Button
                        type="button"
                        variant={formValues.isBold ? "secondary" : "ghost"}
                        size="icon"
                        className={`size-9 ${btnRound}`}
                        onClick={() => toggleTextStyle("bold")}
                        aria-label={t("bold")}
                      >
                        <Bold className="size-5" />
                      </Button>
                      </SidebarTip>
                      <SidebarTip label={t("italic")} className="h-full min-w-0 flex-1">
                      <Button
                        type="button"
                        variant={formValues.isItalic ? "secondary" : "ghost"}
                        size="icon"
                        className={`size-9 ${btnRound}`}
                        onClick={() => toggleTextStyle("italic")}
                        aria-label={t("italic")}
                      >
                        <Italic className="size-5" />
                      </Button>
                      </SidebarTip>
                      <SidebarTip label={t("underline")} className="h-full min-w-0 flex-1">
                      <Button
                        type="button"
                        variant={formValues.isUnderline ? "secondary" : "ghost"}
                        size="icon"
                        className={`size-9 ${btnRound}`}
                        onClick={() => toggleTextStyle("underline")}
                        aria-label={t("underline")}
                      >
                        <Underline className="size-5" />
                      </Button>
                      </SidebarTip>
                      <TextRefactorMenu
                        compact
                        disabled={!formValues.text?.trim()}
                        onRefactor={applyTextRefactor}
                      />
                    </ToolCluster>
                    <Segmented
                      value={formValues.textAlign ?? "left"}
                      options={textAlignOptions}
                      onChange={(align) => updateProp("textAlign", align)}
                      className="w-full min-w-0"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <SidebarTip label={t("bullets")} className="w-full">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`w-full justify-center gap-1.5 bg-muted/40 text-[13px] font-normal ${btnRound}`}
                      onClick={() => applyTextList("bullet")}
                    >
                      <List className="size-5" />
                      {t("bullets")}
                    </Button>
                    </SidebarTip>
                    <SidebarTip label={t("numbers")} className="w-full">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`w-full justify-center gap-1.5 bg-muted/40 text-[13px] font-normal ${btnRound}`}
                      onClick={() => applyTextList("number")}
                    >
                      <ListOrdered className="size-5" />
                      {t("numbers")}
                    </Button>
                    </SidebarTip>
                  </div>

                  <FontSelect
                    value={formValues.fontFamily ?? "Inter"}
                    onChange={(family) => {
                      setFormValues((prev) =>
                        prev ? { ...prev, fontFamily: family } : null,
                      );
                      updateSelected({
                        fontFamily: family,
                      } as unknown as Partial<FabricObject>);
                      setFontOffer(family);
                      if (manager) refreshCanvasFonts(manager.canvas);
                    }}
                  />

                  {fontOffer && (
                    <div className="flex flex-col gap-2 rounded-2xl bg-muted/40 p-2.5">
                      <p className="text-[13px] leading-snug text-foreground">
                        Use {fontOffer} on which slides?
                      </p>
                      <div className="flex gap-1">
                        <SidebarTip label={t("all")} className="min-w-0 flex-1">
                        <Button
                          type="button"
                          size="sm"
                          className={`w-full text-[13px] ${btnRound}`}
                          onClick={() => {
                            applyCarouselFont(fontOffer, manager);
                            setFontOffer(null);
                          }}
                        >
                          {t("all")}
                        </Button>
                        </SidebarTip>
                        <SidebarTip
                          label={
                            markedSlideIds.length === 0 ? t("markHint") : t("updateMarked")
                          }
                          className="min-w-0 flex-1"
                        >
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className={`w-full bg-background/60 text-[13px] ${btnRound}`}
                          disabled={markedSlideIds.length === 0}
                          onClick={() => {
                            applyCarouselFont(fontOffer, manager, markedSlideIds);
                            setFontOffer(null);
                          }}
                        >
                          {t("marked")}
                        </Button>
                        </SidebarTip>
                        <SidebarTip label={t("this")} className="min-w-0 flex-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className={`w-full text-[13px] ${btnRound}`}
                          onClick={() => setFontOffer(null)}
                        >
                          {t("this")}
                        </Button>
                        </SidebarTip>
                      </div>
                    </div>
                  )}

                  <NumberField
                    label={t("size")}
                    value={formValues.fontSize ?? 32}
                    onChange={(v) => {
                      updateProp("fontSize", v);
                      noteStyleEdit();
                    }}
                    min={10}
                    max={500}
                    unit="px"
                  />
                  <NumberField
                    label={t("lineHeight")}
                    value={formValues.lineHeight ?? 1.16}
                    onChange={(v) => updateProp("lineHeight", v)}
                    min={0.8}
                    max={2.5}
                    step={0.05}
                    decimals={2}
                  />
                  <NumberField
                    label={t("letterSpacing")}
                    value={formValues.charSpacing ?? 0}
                    onChange={(v) => updateProp("charSpacing", v)}
                    min={-200}
                    max={800}
                    step={10}
                  />

                  {styleOffer && (
                    <div className="flex flex-col gap-2 rounded-2xl bg-muted/40 p-2.5">
                      <p className="text-[13px] leading-snug text-foreground">
                        Update every{" "}
                        {TEXT_STYLES.find((style) => style.id === styleOffer)?.label.toLowerCase()}{" "}
                        on which slides?
                      </p>
                      <div className="flex gap-1">
                        <SidebarTip label={t("all")} className="min-w-0 flex-1">
                        <Button
                          type="button"
                          size="sm"
                          className={`w-full text-[13px] ${btnRound}`}
                          onClick={applyStyleToCarousel}
                        >
                          {t("all")}
                        </Button>
                        </SidebarTip>
                        <SidebarTip
                          label={
                            markedSlideIds.length === 0 ? t("markHint") : t("updateMarked")
                          }
                          className="min-w-0 flex-1"
                        >
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className={`w-full bg-background/60 text-[13px] ${btnRound}`}
                          disabled={markedSlideIds.length === 0}
                          onClick={() => applyStyleToSlides(markedSlideIds)}
                        >
                          {t("marked")}
                        </Button>
                        </SidebarTip>
                        <SidebarTip label={t("this")} className="min-w-0 flex-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className={`w-full text-[13px] ${btnRound}`}
                          onClick={() => setStyleOffer(null)}
                        >
                          {t("this")}
                        </Button>
                        </SidebarTip>
                      </div>
                    </div>
                  )}
                </CollapsibleGroup>
              )}

              <CollapsibleGroup
                id="rs-fill"
                title={t("color")}
                defaultOpen={!isImage}
              >
                {!isImage ? (
                  <>
                    <TooltipProvider delayDuration={300}>
                      <div className="grid grid-cols-4 gap-1 rounded-md bg-muted/40 p-1.5">
                        {PALETTE_SLOTS.map((slot) => (
                          <Tooltip key={slot.id}>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label={slot.label}
                                onClick={() => assignFillSlot(slot.id)}
                                className={cn(
                                  "flex items-center justify-center rounded-md py-1.5 transition-colors",
                                  boundSlot === slot.id
                                    ? "bg-background"
                                    : "hover:bg-muted/60",
                                )}
                              >
                                <span
                                  className="size-8 rounded-full ring-1 ring-border/50"
                                  style={{ backgroundColor: palette[slot.id] }}
                                />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top" sideOffset={6}>
                              {slot.label}
                            </TooltipContent>
                          </Tooltip>
                        ))}
                      </div>
                    </TooltipProvider>
                    <Segmented
                      value={formValues.gradientFrom ? "gradient" : "solid"}
                      options={[
                        { id: "solid", label: t("solid") },
                        { id: "gradient", label: t("gradient") },
                      ]}
                      onChange={(mode) => {
                        if (mode === "solid") {
                          clearGradient();
                          return;
                        }
                        setGradient(
                          formValues.gradientFrom || formValues.fill || "#111111",
                          formValues.gradientTo || "#ffffff",
                        );
                      }}
                    />
                    {formValues.gradientFrom && formValues.gradientTo ? (
                      <>
                        <ColorPicker
                          label={t("start")}
                          value={formValues.gradientFrom}
                          onChange={(hex) => setGradient(hex, formValues.gradientTo || "#ffffff")}
                        />
                        <ColorPicker
                          label={t("end")}
                          value={formValues.gradientTo}
                          onChange={(hex) => setGradient(formValues.gradientFrom || "#111111", hex)}
                        />
                      </>
                    ) : (
                      <ColorPicker
                        label={isText ? t("textColor") : t("fill")}
                        value={formValues.fill}
                        onChange={(hex) => {
                          setFormValues((prev) => (prev ? { ...prev, fill: hex } : null));
                          updateSelected({
                            fill: hex,
                            swibpSlot: "",
                          } as unknown as Partial<FabricObject>);
                        }}
                      />
                    )}
                  </>
                ) : null}
                {isText && (
                  <ColorPicker
                    label={t("background")}
                    value={
                      formValues.backgroundColor === "transparent"
                        ? ""
                        : (formValues.backgroundColor ?? "")
                    }
                    onChange={(hex) => updateProp("backgroundColor", hex)}
                    trailing={
                      <SidebarTip label={t("clear")}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className={`px-2 text-[13px] ${btnRound}`}
                          onClick={() => updateProp("backgroundColor", "transparent")}
                        >
                          {t("clear")}
                        </Button>
                      </SidebarTip>
                    }
                  />
                )}
                <ColorPicker
                  label={t("stroke")}
                  value={formValues.stroke}
                  onChange={(hex) => updateProp("stroke", hex)}
                />
                <NumberField
                  label={t("strokeWidth")}
                  value={formValues.strokeWidth}
                  onChange={(v) => updateProp("strokeWidth", v)}
                  min={0}
                  max={20}
                  unit="px"
                />
              </CollapsibleGroup>

              <CollapsibleGroup id="rs-appearance" title={t("appearance")} defaultOpen={false}>
                <NumberField
                  label={t("opacity")}
                  value={Math.round(formValues.opacity * 100)}
                  onChange={(v) => updateProp("opacity", v / 100)}
                  min={0}
                  max={100}
                  unit="%"
                />
                {canHaveRadius && (
                  <NumberField
                    label={t("cornerRadius")}
                    value={formValues.rx ?? 0}
                    onChange={updateCornerRadius}
                    min={0}
                    max={120}
                    unit="px"
                  />
                )}
                <NumberField
                  label={t("padding")}
                  value={formValues.padding}
                  onChange={(v) => updateProp("padding", v)}
                  min={0}
                  max={60}
                  unit="px"
                />
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>{t("mask")}</FieldLabel>
                  <Segmented
                    value={(formValues.mask ?? "none") as MaskKind}
                    options={[
                      { id: "none" as MaskKind, label: t("maskNone") },
                      { id: "circle" as MaskKind, label: t("maskCircle") },
                      { id: "rounded" as MaskKind, label: t("maskRound") },
                    ]}
                    onChange={setMask}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Blend</FieldLabel>
                  <BlendSelect
                    value={formValues.blendMode ?? "source-over"}
                    onChange={(value) =>
                      updateProp("blendMode", value, "globalCompositeOperation")
                    }
                  />
                </div>
              </CollapsibleGroup>

              <CollapsibleGroup
                id="rs-effects"
                title={t("shadow")}
                defaultOpen={false}
                headerRight={
                  <SidebarTip label={t("enableShadow")}>
                    <Switch
                      checked={formValues.hasShadow}
                      onCheckedChange={toggleShadow}
                      aria-label={t("enableShadow")}
                    />
                  </SidebarTip>
                }
              >
                {formValues.hasShadow ? (
                  <div className="flex flex-col gap-3">
                    <ColorPicker
                      label={t("color")}
                      value={formValues.shadowColor.slice(0, 7)}
                      onChange={(hex) => updateShadowProp("shadowColor", hex)}
                    />
                    <NumberField
                      label={t("blur")}
                      value={formValues.shadowBlur}
                      onChange={(v) => updateShadowProp("shadowBlur", v)}
                      min={0}
                      max={50}
                      unit="px"
                    />
                    <NumberField
                      label={t("offset")}
                      value={formValues.shadowOffsetY}
                      onChange={(v) => updateShadowProp("shadowOffsetY", v)}
                      min={-30}
                      max={50}
                      unit="px"
                    />
                  </div>
                ) : (
                  <p className="text-[13px] text-muted-foreground">
                    {t("shadowHint")}
                  </p>
                )}
              </CollapsibleGroup>

            </div>
          )}
        </ScrollArea>
          </>
        )}
      </div>
      <ImageCropDialog
        open={cropSrc !== null}
        src={cropSrc}
        onOpenChange={(open) => {
          if (!open) setCropSrc(null);
        }}
        onApply={async (dataUrl) => {
          if (!manager || !selectedObject || selectedObject.type !== "image") return;
          const img = selectedObject as FabricImage;
          await manager.runBatched(async () => {
            const width = img.getScaledWidth();
            await img.setSrc(dataUrl);
            const natural = img.width || 1;
            const next = width / natural;
            img.set({ scaleX: next, scaleY: next });
            img.setCoords();
          });
        }}
      />
    </div>
    </TooltipProvider>
  );
}

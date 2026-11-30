"use client";
import type { IconProps } from "@/components/icons/icon-base";

import { useTranslations } from "next-intl";
import { useMemo, useState, type DragEvent, type ReactNode } from "react";
import { AlignLeftIcon as AlignLeft } from "@/components/icons/align-left";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { DiamondIcon as Diamond } from "@/components/icons/diamond";
import { CircleIcon as Ellipse } from "@/components/icons/circle";
import { EraserIcon as Eraser } from "@/components/icons/eraser";
import { HandIcon as Hand } from "@/components/icons/hand";
import { Heading1Icon as Heading1 } from "@/components/icons/heading-1";
import { Heading2Icon as Heading2 } from "@/components/icons/heading-2";
import { HexagonIcon as Hexagon } from "@/components/icons/hexagon";
import { ImagePlusIcon as ImagePlus } from "@/components/icons/image-plus";
import { LayersIcon as Layers2 } from "@/components/icons/layers";
import { LinkIcon as Link2 } from "@/components/icons/link";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MinimizeIcon as Minimize2 } from "@/components/icons/minimize";
import { MinusIcon as Minus } from "@/components/icons/minus";
import { MousePointerIcon as MousePointer2 } from "@/components/icons/mouse-pointer";
import { QuoteIcon as Quote } from "@/components/icons/quote";
import { ScanSearchIcon as ScanSearch } from "@/components/icons/scan-search";
import { SeparatorHorizontalIcon as SeparatorHorizontal } from "@/components/icons/separator-horizontal";
import { SparkleIcon as Sparkles } from "@/components/icons/sparkle";
import { SquareIcon as Square } from "@/components/icons/square";
import { StarIcon as Star } from "@/components/icons/star";
import { TriangleIcon as Triangle } from "@/components/icons/triangle";
import { TypeIcon as Type } from "@/components/icons/type";
import { CopyMinusIcon } from "@/components/icons/copy-minus";
type LucideIcon = React.ComponentType<IconProps>;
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
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useElementLibrary } from "@/components/canvas/use-element-library";
import { ImageToolStage } from "@/components/canvas/image-tool-stage";
import { useImageTools } from "@/components/canvas/use-image-tools";
import type { UpscaleScale } from "@/actions/image-tools";
import { useCanvasStore } from "@/store/useCanvasStore";

interface ElementsToolbarProps {
  onExit: () => void;
}

interface ToolDef {
  id: string;
  /** Stable English key matching useElementLibrary item labels. */
  actionKey: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  shortcut?: string;
  key?: string;
}


function ToolHint({
  label,
  shortcut,
  hint,
}: {
  label: string;
  shortcut?: string;
  hint?: string;
}) {
  return (
    <span className="flex flex-col items-start gap-0.5">
      <span className="flex items-center gap-1.5">
        {label}
        {shortcut ? (
          <kbd className="rounded-sm bg-background/15 px-1 font-mono text-[10px]">
            {shortcut}
          </kbd>
        ) : null}
      </span>
      {hint ? <span className="opacity-80">{hint}</span> : null}
    </span>
  );
}

function RailTool({
  label,
  hint,
  shortcut,
  active,
  dragging,
  disabled,
  onClick,
  onDragOver,
  onDragLeave,
  onDrop,
  children,
}: {
  label: string;
  hint?: string;
  shortcut?: string;
  active?: boolean;
  dragging?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onDragOver?: (event: DragEvent<HTMLButtonElement>) => void;
  onDragLeave?: () => void;
  onDrop?: (event: DragEvent<HTMLButtonElement>) => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={shortcut ? `${label}, ${shortcut}` : label}
          aria-pressed={active}
          disabled={disabled}
          onClick={onClick}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-40",
            active || dragging
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={10}>
        <ToolHint label={label} shortcut={shortcut} hint={hint} />
      </TooltipContent>
    </Tooltip>
  );
}

function SplitTool({
  label,
  hint,
  shortcut,
  active,
  dragging,
  disabled,
  onClick,
  onDragOver,
  onDragLeave,
  onDrop,
  open,
  onOpenChange,
  panel,
  children,
}: {
  label: string;
  hint?: string;
  shortcut?: string;
  active?: boolean;
  dragging?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onDragOver?: (event: DragEvent<HTMLButtonElement>) => void;
  onDragLeave?: () => void;
  onDrop?: (event: DragEvent<HTMLButtonElement>) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  panel: ReactNode;
  children: ReactNode;
}) {
  const lit = Boolean(active || dragging || open);

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <div
        className={cn(
          "flex h-9 shrink-0 items-center rounded-md p-0.5 transition-colors",
          lit ? "bg-foreground text-background" : "bg-transparent",
        )}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={shortcut ? `${label}, ${shortcut}` : label}
              aria-pressed={active}
              disabled={disabled}
              onClick={onClick}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={cn(
                "flex size-8 items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-40",
                lit
                  ? "text-background hover:bg-background/15"
                  : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
              )}
            >
              {children}
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={10}>
            <ToolHint label={label} shortcut={shortcut} hint={hint} />
          </TooltipContent>
        </Tooltip>

        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`${label} options`}
            disabled={disabled}
            className={cn(
              "flex h-8 w-6 items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-40",
              lit
                ? "text-background/80 hover:bg-background/15 hover:text-background"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
            )}
          >
            <ChevronDown className="size-3.5" />
          </button>
        </PopoverTrigger>
      </div>

      <PopoverContent
        side="top"
        align="center"
        sideOffset={12}
        className="w-auto rounded-2xl p-2"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {panel}
      </PopoverContent>
    </Popover>
  );
}

function ToolFlyout({
  tools,
  activeId,
  disabled,
  onUse,
}: {
  tools: ToolDef[];
  activeId: string;
  disabled?: boolean;
  onUse: (tool: ToolDef) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = tools.find((tool) => tool.id === activeId) ?? tools[0];
  const Icon = active.icon;

  return (
    <SplitTool
      label={active.label}
      hint={active.hint}
      shortcut={active.shortcut}
      disabled={disabled}
      open={open}
      onOpenChange={setOpen}
      onClick={() => onUse(active)}
      panel={
        <div
          className={cn(
            "grid gap-1",
            tools.length > 6 ? "grid-cols-3" : "grid-cols-1",
          )}
        >
          {tools.map((tool) => {
            const ItemIcon = tool.icon;
            const selected = tool.id === active.id;
            return (
              <button
                key={tool.id}
                type="button"
                title={tool.hint}
                onClick={() => {
                  onUse(tool);
                  setOpen(false);
                }}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-md px-2.5 text-[13px] font-medium transition-colors",
                  tools.length > 6 && "flex-col justify-center gap-1 px-2 py-2 h-auto min-w-16",
                  selected
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                <ItemIcon className="size-5 shrink-0" />
                {tools.length > 6 ? (
                  <span className="max-w-full truncate text-[11px]">{tool.label}</span>
                ) : (
                  <>
                    <span className="flex-1 text-left">{tool.label}</span>
                    {tool.shortcut ? (
                      <kbd className="rounded-sm bg-muted/60 px-1 font-mono text-[10px] text-muted-foreground">
                        {tool.shortcut}
                      </kbd>
                    ) : null}
                  </>
                )}
              </button>
            );
          })}
        </div>
      }
    >
      <Icon className="size-5" />
    </SplitTool>
  );
}

function BarDivider() {
  return <div className="mx-0.5 h-5 w-px shrink-0 bg-border/70" />;
}

export function ElementsToolbar({ onExit }: ElementsToolbarProps) {
  const t = useTranslations("editor");
  const tc = useTranslations("common");


  const SHAPES: ToolDef[] = useMemo(
    () => [
      { id: "rectangle", actionKey: "Rectangle", label: t("elements.rectangle"), hint: t("elements.rectangle"), icon: Square, shortcut: "R", key: "r" },
      { id: "ellipse", actionKey: "Ellipse", label: t("elements.ellipse"), hint: t("elements.oval"), icon: Ellipse, shortcut: "O", key: "o" },
      { id: "circle", actionKey: "Circle", label: t("elements.circle"), hint: t("elements.circle"), icon: Circle },
      { id: "line", actionKey: "Line", label: t("elements.line"), hint: t("elements.straightLine"), icon: Minus, shortcut: "L", key: "l" },
      { id: "triangle", actionKey: "Triangle", label: t("elements.triangle"), hint: t("elements.triangle"), icon: Triangle },
      { id: "diamond", actionKey: "Diamond", label: t("elements.diamond"), hint: t("elements.diamond"), icon: Diamond },
      { id: "star", actionKey: "Star", label: t("elements.star"), hint: t("elements.fivePointStar"), icon: Star },
      { id: "hexagon", actionKey: "Hexagon", label: t("elements.hexagon"), hint: t("elements.hexagon"), icon: Hexagon },
      { id: "divider", actionKey: "Divider", label: t("elements.divider"), hint: t("elements.thinRule"), icon: SeparatorHorizontal },
    ],
    [t],
  );

  const TEXTS: ToolDef[] = useMemo(
    () => [
      { id: "heading", actionKey: "Heading", label: t("elements.heading"), hint: t("elements.largeTitle"), icon: Heading1 },
      { id: "subtitle", actionKey: "Subtitle", label: t("elements.subtitle"), hint: t("elements.smallerTitleUnder"), icon: Heading2 },
      { id: "paragraph", actionKey: "Paragraph", label: t("elements.paragraph"), hint: t("elements.bodyText"), icon: AlignLeft, shortcut: "T", key: "t" },
      { id: "quote", actionKey: "Quote", label: t("elements.quote"), hint: t("elements.quotedLine"), icon: Quote },
    ],
    [t],
  );


  const {
    manager,
    sections,
    fileInputRef,
    isDragging,
    setIsDragging,
    imageUrl,
    setImageUrl,
    urlLoading,
    urlError,
    setUrlError,
    addImageFromFile,
    handleImageFileChange,
    addImageFromUrl,
  } = useElementLibrary();

  const handActive = useCanvasStore((s) => s.handActive);
  const setHandActive = useCanvasStore((s) => s.setHandActive);
  const eraserActive = useCanvasStore((s) => s.eraserActive);
  const setEraserActive = useCanvasStore((s) => s.setEraserActive);
  const [shapeId, setShapeId] = useState(SHAPES[0].id);
  const [textId, setTextId] = useState(TEXTS[0].id);
  const [imageOpen, setImageOpen] = useState(false);
  const [enhanceOpen, setEnhanceOpen] = useState(false);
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
  const EnhanceIcon = enhanceBusy ? Loader2 : Sparkles;

  const actions = useMemo(() => {
    const map = new Map<string, () => void>();
    for (const section of sections) {
      for (const item of section.items) map.set(item.label, item.action);
    }
    return map;
  }, [sections]);

  const releaseHand = () => {
    setHandActive(false);
    setEraserActive(false);
  };

  const useTool = (tool: ToolDef, slot: "shape" | "text") => {
    releaseHand();
    if (slot === "shape") setShapeId(tool.id);
    else setTextId(tool.id);
    actions.get(tool.actionKey)?.();
  };


  const onImageDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (manager) setIsDragging(true);
  };

  const onImageDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) addImageFromFile(file);
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
        <div className="pointer-events-auto flex h-12 w-fit max-w-[calc(100vw-24px)] items-center border border-border/40 gap-1 overflow-x-auto rounded-md bg-background p-1">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageFileChange}
            accept="image/*"
            className="hidden"
            disabled={!manager}
          />

          <RailTool
            label={t("tools.move")}
            hint={t("tools.moveHint")}
            shortcut="V"
            active={!handActive && !eraserActive}
            disabled={!manager}
            onClick={releaseHand}
          >
            <MousePointer2 className="size-5" />
          </RailTool>
          <RailTool
            label={t("tools.hand")}
            hint={t("tools.handHint")}
            shortcut="H"
            active={handActive}
            disabled={!manager}
            onClick={() => setHandActive(!handActive)}
          >
            <Hand className="size-5" />
          </RailTool>
          <RailTool
            label={t("tools.eraser")}
            hint={t("tools.eraserHint")}
            shortcut="E"
            active={eraserActive}
            disabled={!manager}
            onClick={() => setEraserActive(!eraserActive)}
          >
            <Eraser className="size-5" />
          </RailTool>

          <BarDivider />

          <ToolFlyout
            tools={SHAPES}
            activeId={shapeId}
            disabled={!manager}
            onUse={(tool) => useTool(tool, "shape")}
          />
          <ToolFlyout
            tools={TEXTS}
            activeId={textId}
            disabled={!manager}
            onUse={(tool) => useTool(tool, "text")}
          />

          <SplitTool
            label={t("tools.image")}
            hint={t("tools.imageHint")}
            dragging={isDragging}
            disabled={!manager}
            open={imageOpen}
            onOpenChange={setImageOpen}
            onClick={() => {
              releaseHand();
              fileInputRef.current?.click();
            }}
            onDragOver={onImageDragOver}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onImageDrop}
            panel={
              <div className="w-64 space-y-2 p-1">
                <button
                  type="button"
                  onClick={() => {
                    fileInputRef.current?.click();
                    setImageOpen(false);
                  }}
                  className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <ImagePlus className="size-5" />
                  {t("tools.uploadImage")}
                </button>
                <div className="space-y-1.5 px-1">
                  <p className="text-[12px] font-medium text-muted-foreground">
                    {t("tools.fromLink")}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <div className="relative min-w-0 flex-1">
                      <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="url"
                        placeholder={t("tools.imageUrl")}
                        value={imageUrl}
                        disabled={!manager}
                        onChange={(event) => {
                          setImageUrl(event.target.value);
                          setUrlError(null);
                        }}
                        onKeyDown={(event) => {
                          event.stopPropagation();
                          if (event.key === "Enter") {
                            event.preventDefault();
                            void addImageFromUrl().then(() => setImageOpen(false));
                          }
                        }}
                        className="h-9 rounded-md border-0 bg-muted/40 pl-10 text-[13px] shadow-none"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={!manager || urlLoading || !imageUrl.trim()}
                      onClick={() =>
                        void addImageFromUrl().then(() => setImageOpen(false))
                      }
                      className="h-9 shrink-0 rounded-md px-2.5 text-[13px]"
                    >
                      {urlLoading ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        t("tools.add")
                      )}
                    </Button>
                  </div>
                  {urlError ? (
                    <p className="text-[13px] text-destructive">{urlError}</p>
                  ) : null}
                </div>
              </div>
            }
          >
            <ImagePlus className="size-5" />
          </SplitTool>

          <SplitTool
            label={t("tools.enhance")}
            hint={
              enhanceBusy
                ? t("tools.working")
                : enhanceError
                  ? enhanceError
                  : t("tools.imageToolsHint")
            }
            disabled={!canEnhance && !enhanceBusy}
            open={enhanceOpen}
            onOpenChange={setEnhanceOpen}
            onClick={() => {
              releaseHand();
              setEnhanceOpen(true);
              void removeBackground();
            }}
            panel={
              <div className="w-64 space-y-2 p-1">
                {develop ? (
                  <ImageToolStage
                    develop={develop}
                    label={
                      develop.tool === "upscale"
                        ? t("tools.upscale")
                        : t("tools.removeBg")
                    }
                    onRetry={() => void retryImageTool()}
                  />
                ) : null}
                <button
                  type="button"
                  disabled={!canEnhance}
                  onClick={() => {
                    void removeBackground();
                  }}
                  className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
                >
                  <CopyMinusIcon className="size-5" />
                  {t("tools.removeBg")}
                </button>
                <p className="px-3 pt-1.5 pb-1 text-[12px] font-medium text-muted-foreground">
                  {t("tools.upscale")}
                </p>
                {([2, 3, 4] as UpscaleScale[]).map((value) => (
                  <button
                    key={value}
                    type="button"
                    disabled={!canEnhance}
                    onClick={() => {
                      setEnhanceScale(value);
                      void upscale(value);
                    }}
                    className={cn(
                      "flex h-9 w-full items-center gap-2 rounded-md px-3 text-[13px] font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
                      enhanceScale === value
                        ? "bg-muted text-foreground"
                        : "text-foreground",
                    )}
                  >
                    <ScanSearch className="size-5" />
                    {`${t("tools.upscale")} ${value}×`}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={!canEnhance}
                  onClick={() => {
                    void magicLayer();
                    setEnhanceOpen(false);
                  }}
                  className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
                >
                  <Layers2 className="size-5" />
                  {t("tools.magicLayer")}
                </button>
                {enhanceError ? (
                  <p className="px-3 pt-1 text-[13px] text-destructive">
                    {enhanceError}
                  </p>
                ) : null}
              </div>
            }
          >
            <EnhanceIcon className={cn("size-5", enhanceBusy && "animate-spin")} />
          </SplitTool>

          <BarDivider />

          <RailTool label={t("tools.exit")} hint={t("tools.exitHint")} onClick={onExit}>
            <Minimize2 className="size-5" />
          </RailTool>
        </div>
      </div>
    </TooltipProvider>
  );
}

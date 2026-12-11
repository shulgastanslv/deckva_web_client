"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { XIcon as X } from "@/components/icons/x";

import { ToolAvatar } from "@/components/canvas/sidebar/tool-avatars";
import {
  sidebarActionBtn,
  sidebarFieldInput,
  sidebarHint,
  sidebarSelectTrigger,
  sidebarTextarea,
} from "@/components/canvas/sidebar/sidebar-ui";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { useCanvasObjects } from "@/hooks/use-canvas-objects";
import { useSlides } from "@/hooks/use-slides";
import { slidesFromLines, splitSlideLines, TEXT_STYLES, type TextStyleId } from "@/lib/canvas/document";
import { carouselTextHits, replaceTextInJSON, replaceTextOnNodes } from "@/lib/canvas/find-text";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import type { Corner, SlideNumberStyle } from "@/lib/canvas/objects";
import { formatSlideNumber } from "@/lib/canvas/objects";
import type { FrameKind } from "@/lib/canvas/frames";
import {
  buildDeviceRow,
  buildRankedMockupSlides,
  fillMockupsFromImages,
} from "@/lib/canvas/mockup-batch";
import { ChoosePhotoDropdown } from "@/components/studio/create/choose-photo-dropdown";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import {
  getTool,
  type StudioTool,
  type StudioToolId,
} from "@/lib/studio/tools-catalog";
import {
  loadImageElement,
  recommendSeamlessSlideCount,
  seamlessSlidesFromDataUrls,
  sliceImageToDataUrls,
  type SeamlessLayout,
} from "@/lib/canvas/seamless-split";
import { useCanvasStore } from "@/store/useCanvasStore";
import { cn } from "@/lib/utils";

const NUMBER_STYLES: readonly SlideNumberStyle[] = ["1", "01", "1 / 8"];

const CORNER_IDS: readonly Corner[] = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

const CORNER_MSG: Record<Corner, "workspace.topLeft" | "workspace.topRight" | "workspace.bottomLeft" | "workspace.bottomRight"> = {
  "top-left": "workspace.topLeft",
  "top-right": "workspace.topRight",
  "bottom-left": "workspace.bottomLeft",
  "bottom-right": "workspace.bottomRight",
};

const DEVICE_OPTIONS: { id: FrameKind; label: string }[] = [
  { id: "iphone18pro", label: "iPhone 18 Pro" },
  { id: "iphone17pro", label: "iPhone 17 Pro" },
  { id: "iphone17promax", label: "iPhone 17 Pro Max" },
  { id: "iphoneAir", label: "iPhone Air" },
];

const ROW_COUNTS = [3, 4, 5] as const;


const CATALOG_KEY: Partial<
  Record<StudioToolId, "mockups" | "slidesFromText" | "progressDots" | "photoSplitter">
> = {
  mockups: "mockups",
  "slides-from-text": "slidesFromText",
  "progress-dots": "progressDots",
  "photo-splitter": "photoSplitter",
};

function localizeCatalogTool(tool: StudioTool, t: (key: string) => string): StudioTool {
  const key = CATALOG_KEY[tool.id];
  if (!key) return tool;
  try {
    return {
      ...tool,
      title: t(`catalog.${key}.title`),
      description: t(`catalog.${key}.description`),
      longDescription: t(`catalog.${key}.long`),
      runLabel: t(`catalog.${key}.run`),
    };
  } catch {
    return tool;
  }
}

function FieldLabel({ children }: { children: ReactNode }) {
  return <p className="px-0.5 text-[12px] font-medium text-muted-foreground">{children}</p>;
}

function isCorner(value: string): value is Corner {
  return (CORNER_IDS as readonly string[]).includes(value);
}

export function SlideNumberPanel() {
  const t = useTranslations("editor.tools");

  const manager = useCanvasManager();
  const { currentIndex, slides } = useSlides();
  const [numberStyle, setNumberStyle] = useState<SlideNumberStyle>("1");
  const [numberCorner, setNumberCorner] = useState<Corner>("top-left");
  const slideIndex = Math.max(currentIndex, 0);
  const slideTotal = Math.max(slides.length, 1);

  const addToAllSlides = () => {
    if (!manager) return;
    // Place on the open slide; editor chrome sync stamps the same counter onto every slide.
    manager.objects.addSlideNumber(
      numberStyle,
      slideIndex,
      slideTotal,
      numberCorner,
    );
    manager.commit();
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.format")}</FieldLabel>
        <Select
          value={numberStyle}
          onValueChange={(next) => {
            if (next === "1" || next === "01" || next === "1 / 8") setNumberStyle(next);
          }}
        >
 <SelectTrigger className={sidebarSelectTrigger} aria-label={t("workspace.numberFormat")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-2xl p-1.5">
            <p className="px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
              {t("workspace.format")}
            </p>
            {NUMBER_STYLES.map((style) => (
              <SelectItem key={style} value={style} className="text-[13px]">
                {formatSlideNumber(style, slideIndex, slideTotal)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.corner")}</FieldLabel>
        <Select
          value={numberCorner}
          onValueChange={(next) => {
            if (isCorner(next)) setNumberCorner(next);
          }}
        >
 <SelectTrigger className={sidebarSelectTrigger} aria-label={t("workspace.corner")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-2xl p-1.5">
            <p className="px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
              {t("workspace.corner")}
            </p>
            {CORNER_IDS.map((corner) => (
              <SelectItem key={corner} value={corner} className="text-[13px]">
                {t(CORNER_MSG[corner])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <button
        type="button"
        disabled={!manager}
        onClick={addToAllSlides}
        className={cn(sidebarActionBtn, "w-full")}
      >
        {t("workspace.addNumberAll")}
      </button>
    </div>
  );
}

function ProgressDotsPanel() {
  const t = useTranslations("editor.tools");

  const manager = useCanvasManager();
  const { currentIndex, slides } = useSlides();
  const slideIndex = Math.max(currentIndex, 0);
  const slideTotal = Math.max(slides.length, 1);

  return (
    <div className="space-y-3">
      <p className={sidebarHint}>
        Adds bottom dots for slide {slideIndex + 1} of {slideTotal}.
      </p>
      <button
        type="button"
        disabled={!manager}
        onClick={() => manager?.objects.addProgressDots(slideTotal, slideIndex)}
        className={cn(sidebarActionBtn, "w-full")}
      >
        {t("workspace.addProgressDots")}
      </button>
    </div>
  );
}

function SlidesFromTextPanel() {
  const t = useTranslations("editor.tools");

  const slidesController = useSlidesController();
  const [prompt, setPrompt] = useState("");
  const [slideStyle, setSlideStyle] = useState<TextStyleId>("heading");
  const lineCount = splitSlideLines(prompt).length;

  const generateSlides = () => {
    if (!lineCount || !slidesController) return;
    const state = useCanvasStore.getState();
    const next = slidesFromLines({
      text: prompt,
      styleId: slideStyle,
      style: state.textStyles[slideStyle],
      palette: state.palette,
      chrome: state.chrome,
      width: state.canvasDimensions.width,
      height: state.canvasDimensions.height,
    });
    if (next.length === 0) return;
    state.setSlides(next);
    state.setCurrentSlideId(next[0]!.id);
    state.setDirty(true);
    void slidesController.loadCurrent();
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.oneLineOneSlide")}</FieldLabel>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder={t("workspace.titlesPlaceholder")}
          rows={4}
          className={sidebarTextarea}
        />
      </div>
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.textStyle")}</FieldLabel>
        <Select
          value={slideStyle}
          onValueChange={(next) => {
            if (TEXT_STYLES.some((style) => style.id === next)) {
              setSlideStyle(next as TextStyleId);
            }
          }}
        >
 <SelectTrigger className={sidebarSelectTrigger} aria-label={t("workspace.textStyle")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {TEXT_STYLES.map((style) => (
              <SelectItem key={style.id} value={style.id} className="text-[13px]">
                {style.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <button
        type="button"
        disabled={!lineCount || !slidesController}
        onClick={generateSlides}
        className={cn(sidebarActionBtn, "w-full")}
      >
        {lineCount > 0 ? `Make ${lineCount} slides` : t("workspace.makeSlides")}
      </button>
    </div>
  );
}

export function FindReplacePanel() {
  const t = useTranslations("editor.tools");

  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const { currentSlideId, slides } = useSlides();
  const objects = useCanvasObjects();
  const [findQuery, setFindQuery] = useState("");
  const [findReplacement, setFindReplacement] = useState("");
  const [textTick, setTextTick] = useState(0);

  useEffect(() => {
    if (!manager) return;
    const bump = () => setTextTick((tick) => tick + 1);
    manager.canvas.on("text:changed", bump);
    return () => {
      manager.canvas.off("text:changed", bump);
    };
  }, [manager]);

  const textHits = useMemo(() => {
    return carouselTextHits({
      query: findQuery.trim(),
      matchCase: false,
      slides: slides.map((slide) => ({
        id: slide.id,
        objects:
          slide.id === currentSlideId && manager
            ? manager.canvas.getObjects()
            : (slide.canvasJSON.objects ?? []),
      })),
    });
  }, [slides, currentSlideId, manager, findQuery, textTick, objects]);

  const replaceText = () => {
    const query = findQuery.trim();
    if (!query || !slidesController) return;
    slidesController.saveCurrent();
    const store = useCanvasStore.getState();
    let total = 0;
    const touched: number[] = [];
    const next = store.slides.map((slide) => {
      const replaced = replaceTextInJSON(slide.canvasJSON, query, findReplacement, false);
      total += replaced.count;
      if (replaced.count <= 0) return slide;
      touched.push(slide.id);
      return {
        ...slide,
        canvasJSON: replaced.json,
        thumbnail: slide.id === store.currentSlideId ? slide.thumbnail : null,
      };
    });
    if (total === 0) return;
    store.setSlides(next);
    if (manager) {
      replaceTextOnNodes(manager.canvas.getObjects(), query, findReplacement, false);
      manager.canvas.requestRenderAll();
      manager.commit();
    }
    store.setDirty(true);
    scheduleSlideThumbnailHydration(touched);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.find")}</FieldLabel>
        <input
          value={findQuery}
          onChange={(event) => setFindQuery(event.target.value)}
          onKeyDown={(event) => event.stopPropagation()}
          placeholder={t("workspace.textToFind")}
          aria-label={t("workspace.findText")}
          className={sidebarFieldInput}
        />
      </div>
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.replaceWith")}</FieldLabel>
        <input
          value={findReplacement}
          onChange={(event) => setFindReplacement(event.target.value)}
          onKeyDown={(event) => event.stopPropagation()}
          placeholder={t("workspace.newText")}
          aria-label={t("workspace.replacementText")}
          className={sidebarFieldInput}
        />
      </div>
      <p className="text-[12px] text-muted-foreground">
        {findQuery.trim()
          ? textHits.count === 0
            ? t("workspace.noMatches")
            : `${textHits.count} match${textHits.count === 1 ? "" : "es"}`
          : t("workspace.typeToSearch")}
      </p>
      <button
        type="button"
        disabled={!findQuery.trim() || textHits.count === 0}
        onClick={replaceText}
        className={cn(sidebarActionBtn, "w-full")}
      >
        {t("workspace.replaceAll")}
      </button>
    </div>
  );
}

function MockupsPanel() {
  const t = useTranslations("editor.tools");

  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const fillInputRef = useRef<HTMLInputElement>(null);
  const [titles, setTitles] = useState("Next.js\nRemix\nNuxt\nSvelteKit\nAstro");
  const [device, setDevice] = useState<FrameKind>("iphone18pro");
  const [action, setAction] = useState<"list" | "row" | "fill">("list");
  const [rowCount, setRowCount] = useState<(typeof ROW_COUNTS)[number]>(5);
  const [busy, setBusy] = useState(false);

  const lineCount = splitSlideLines(titles).length;
  const ready = !!manager && !!slidesController && !busy;

  const run = async (task: () => Promise<void>) => {
    if (!ready) return;
    setBusy(true);
    try {
      await task();
    } catch (err) {
      reportError(err, messages.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.device")}</FieldLabel>
        <Select
          value={device}
          onValueChange={(value) => {
            if (DEVICE_OPTIONS.some((option) => option.id === value)) {
              setDevice(value as FrameKind);
            }
          }}
        >
 <SelectTrigger className={sidebarSelectTrigger} aria-label={t("workspace.device")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {DEVICE_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id} className="text-[13px]">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <FieldLabel>{t("workspace.action")}</FieldLabel>
        <Select
          value={action}
          onValueChange={(value) => {
            if (value === "list" || value === "row" || value === "fill") setAction(value);
          }}
        >
 <SelectTrigger className={sidebarSelectTrigger} aria-label={t("workspace.action")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="list" className="text-[13px]">
              {t("workspace.rankedList")}
            </SelectItem>
            <SelectItem value="row" className="text-[13px]">
              {t("workspace.rowOnSlide")}
            </SelectItem>
            <SelectItem value="fill" className="text-[13px]">
              {t("workspace.fillScreenshots")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {action === "list" ? (
        <div className="space-y-1.5">
          <FieldLabel>{t("workspace.titles")}</FieldLabel>
          <textarea
            value={titles}
            onChange={(event) => setTitles(event.target.value)}
            placeholder={"Next.js\nRemix\nNuxt"}
            rows={4}
            className={sidebarTextarea}
          />
        </div>
      ) : null}

      {action === "row" ? (
        <div className="space-y-1.5">
          <FieldLabel>{t("workspace.count")}</FieldLabel>
          <Select
            value={String(rowCount)}
            onValueChange={(value) => {
              const next = Number(value);
              if (ROW_COUNTS.includes(next as (typeof ROW_COUNTS)[number])) {
                setRowCount(next as (typeof ROW_COUNTS)[number]);
              }
            }}
          >
 <SelectTrigger className={sidebarSelectTrigger} aria-label={t("workspace.rowCount")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {ROW_COUNTS.map((count) => (
                <SelectItem key={count} value={String(count)} className="text-[13px]">
                  {count} devices
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <input
        ref={fillInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = event.target.files;
          event.target.value = "";
          if (!files?.length || !manager || !slidesController) return;
          void run(async () => {
            const screens: string[] = [];
            for (const file of Array.from(files)) {
              if (!file.type.startsWith("image/")) continue;
              screens.push(await fileToDataUrl(file, { maxEdge: 1600, quality: 0.88 }));
            }
            if (screens.length === 0) return;
            await fillMockupsFromImages({
              manager,
              slides: slidesController,
              kind: device,
              screens,
              mode: "per-slide",
            });
          });
        }}
      />

      <button
        type="button"
        disabled={!ready || (action === "list" && lineCount === 0)}
        onClick={() => {
          if (action === "fill") {
            fillInputRef.current?.click();
            return;
          }
          void run(async () => {
            if (action === "list") {
              await buildRankedMockupSlides({
                manager: manager!,
                slides: slidesController!,
                kind: device,
                titles: splitSlideLines(titles),
              });
              return;
            }
            await buildDeviceRow({
              manager: manager!,
              kind: device,
              count: rowCount,
            });
          });
        }}
        className={cn(sidebarActionBtn, "w-full")}
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
        {busy
          ? t("workspace.working")
          : action === "list"
            ? `Build ${lineCount || ""} slides`
            : action === "row"
              ? `Place ${rowCount} devices`
              : t("workspace.pickScreenshots")}
      </button>
    </div>
  );
}

export function ToolPanel({ id }: { id: StudioToolId }) {
  switch (id) {
    case "mockups":
      return <MockupsPanel />;
    case "progress-dots":
      return <ProgressDotsPanel />;
    case "slides-from-text":
      return <SlidesFromTextPanel />;
    case "photo-splitter":
      return <PhotoSplitterPanel />;
    default:
      return null;
  }
}

function PhotoSplitterPanel() {
  const tCreate = useTranslations("studio.create");
  const slidesController = useSlidesController();
  const dims = useCanvasStore((s) => s.canvasDimensions);
  const setCanvasDimensions = useCanvasStore((s) => s.setCanvasDimensions);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [count, setCount] = useState(5);
  const [layout, setLayout] = useState<SeamlessLayout>("panorama");
  const [busy, setBusy] = useState(false);
  const [sliderMax, setSliderMax] = useState(10);
  const [qualityHint, setQualityHint] = useState<string | null>(null);

  useEffect(() => {
    if (!fileUrl) {
      setSliderMax(10);
      setQualityHint(null);
      return;
    }
    let cancelled = false;
    void loadImageElement(fileUrl)
      .then((img) => {
        if (cancelled) return;
        const plan = recommendSeamlessSlideCount(
          img.naturalWidth || img.width,
          img.naturalHeight || img.height,
          { width: dims.width, height: dims.height },
          "horizontal",
          layout,
          null,
        );
        setSliderMax(plan.sliderMax);
        setCount(plan.recommended);
        setQualityHint(
          plan.canMeetTarget
            ? tCreate("seamlessQualityOk", { n: plan.maxWithoutUpscale })
            : tCreate("seamlessQualityWarn"),
        );
      })
      .catch(() => {
        if (cancelled) return;
        setSliderMax(10);
        setQualityHint(null);
      });
    return () => {
      cancelled = true;
    };
  }, [fileUrl, layout, dims.width, dims.height, tCreate]);

  const run = async () => {
    if (!fileUrl || !slidesController) return;
    setBusy(true);
    try {
      const slidesCount = Math.min(count, sliderMax);
      const { dataUrls, width, height } = await sliceImageToDataUrls(
        fileUrl,
        slidesCount,
        { width: dims.width, height: dims.height },
        "horizontal",
        layout,
      );
      // Keep canvas at native tile size so Fabric does not upscale soft JPEGs.
      setCanvasDimensions({ width, height });
      const fabricSlides = seamlessSlidesFromDataUrls(dataUrls, {
        width,
        height,
      });
      const next = fabricSlides.map((canvasJSON, index) => ({
        id: index + 1,
        canvasJSON,
        thumbnail: null as string | null,
      }));
      const state = useCanvasStore.getState();
      state.setSlides(next);
      state.setCurrentSlideId(1);
      state.setDirty(true);
      await slidesController.loadCurrent();
      scheduleSlideThumbnailHydration();
    } catch (error) {
      reportError(error, "Couldn't split that photo");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className={sidebarHint}>
        Crop one photo into slides — panorama swipe or collage grid.
      </p>
      <ChoosePhotoDropdown
        value={fileUrl || null}
        onChange={setFileUrl}
        disabled={busy}
        maxEdge={4096}
      />
      {fileUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={fileUrl}
          alt=""
          className="max-h-28 w-full rounded-md object-cover"
        />
      ) : null}
      <div className="space-y-1.5">
        <FieldLabel>Crop</FieldLabel>
        <Select
          value={layout}
          onValueChange={(next) => {
            if (next === "panorama" || next === "collage") setLayout(next);
          }}
        >
          <SelectTrigger className={sidebarSelectTrigger}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="panorama" className="text-[13px]">
              Panorama
            </SelectItem>
            <SelectItem value="collage" className="text-[13px]">
              Collage
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <FieldLabel>
          Slides ({Math.min(count, sliderMax)})
        </FieldLabel>
        <input
          type="range"
          min={2}
          max={sliderMax}
          value={Math.min(count, sliderMax)}
          onChange={(e) => setCount(Number(e.target.value))}
          className="w-full"
        />
        {qualityHint ? (
          <p className="text-[11px] leading-snug text-muted-foreground">
            {qualityHint}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        disabled={!fileUrl || busy || !slidesController}
        onClick={() => void run()}
        className={cn(sidebarActionBtn, "w-full")}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          tCreate("seamlessCreate")
        )}
      </button>
    </div>
  );
}

/** Figma-style floating tool panel (popover), not a modal dialog. */
export function ToolRunDialog({
  toolId,
  open,
  onOpenChange,
  anchor,
}: {
  toolId: StudioToolId | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchor?: ReactNode;
}) {
  const t = useTranslations("editor.tools");
  const [cached, setCached] = useState<StudioTool | null>(null);
  useEffect(() => {
    if (toolId) setCached(getTool(toolId) ?? null);
  }, [toolId]);
  const raw = (toolId ? getTool(toolId) : null) ?? cached;
  const tool = raw ? localizeCatalogTool(raw, t) : null;

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {anchor ? <PopoverTrigger asChild>{anchor}</PopoverTrigger> : null}
      <PopoverContent
        align="start"
        side="right"
        sideOffset={10}
        collisionPadding={12}
        className="w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border-0 bg-popover p-0 shadow-sm dark:border dark:border-border/50"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {tool ? (
          <>
            <div className="flex items-center gap-2 border-b border-border/40 px-3.5 py-2.5">
              <ToolAvatar tool={tool} size="sm" />
              <p className="min-w-0 flex-1 truncate text-[13px] font-semibold text-foreground">
                {tool.title}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
 className="rounded-md"
                onClick={() => onOpenChange(false)}
                aria-label={t("workspace.close")}
              >
                <X className="size-5" />
              </Button>
            </div>
            <div className="max-h-[min(28rem,70vh)] space-y-4 overflow-y-auto overscroll-contain px-3.5 py-3 [scrollbar-width:thin]">
              <p className="text-[12px] leading-snug text-muted-foreground">
                {tool.description}
              </p>
              <ToolPanel id={tool.id} />
            </div>
          </>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

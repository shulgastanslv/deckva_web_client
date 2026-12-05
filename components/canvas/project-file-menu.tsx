"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { CropIcon as Crop } from "@/components/icons/crop";
import { DownloadIcon as Download } from "@/components/icons/download";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LockIcon as Lock } from "@/components/icons/lock";
import { SquareCheckIcon as SquareCheck } from "@/components/icons/square-check";
import { HelpIcon as HelpCircle } from "@/components/icons/help";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SaveIcon as Save } from "@/components/icons/save";
import { ShareIcon as Share2 } from "@/components/icons/share";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSyncLayoutGrid } from "@/components/canvas/grid-controls";
import { duplicateProject, setProjectPublic } from "@/actions/projects";
import { signalProjectVisibilityChanged } from "@/lib/studio/queries";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { useProject } from "@/hooks/use-project";
import { formatShortcut } from "@/lib/keyboard/platform";
import { fitCanvasJSON } from "@/lib/canvas/fit-frame";
import {
  quickExportSlides,
  type QuickExportFormat,
} from "@/lib/export/quick-export";
import { CANVAS_RATIOS, STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";
import { useCanvasStore } from "@/store/useCanvasStore";
import { messages } from "@/lib/messages";
import { notify } from "@/lib/notify";
import { pushMyNotification } from "@/lib/notifications/client";
import { reportError } from "@/lib/report-error";
import { cn } from "@/lib/utils";
import { controlH } from "@/components/ui/control";
import { useTranslations } from "next-intl";

const ghostTrigger = cn(
  "inline-flex items-center gap-1.5 rounded-md border-none bg-transparent px-2.5 text-[13px] font-medium text-foreground shadow-none hover:bg-muted/40 data-[state=open]:bg-muted/40",
  controlH,
);

const menuItem =
  "gap-2 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

const RATIOS = STUDIO_RATIO_KEYS;

type ProjectFileMenuProps = {
  onExport?: () => void;
  onShare?: () => void;
  onHelp?: () => void;
};

export function ProjectFileMenu({ onExport, onShare, onHelp }: ProjectFileMenuProps) {
  useSyncLayoutGrid();
  const t = useTranslations("editor.fileMenu");
  const tc = useTranslations("common");
  const te = useTranslations("dialogs.export");
  const tn = useTranslations("notify");
  const router = useRouter();
  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const { rename, persist } = useProject();
  const projectTitle = useCanvasStore((s) => s.projectTitle);
  const currentProjectId = useCanvasStore((s) => s.currentProjectId);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const currentRatio = useCanvasStore((s) => s.currentRatio);
  const setCurrentRatio = useCanvasStore((s) => s.setCurrentRatio);
  const slides = useCanvasStore((s) => s.slides);
  const markedSlideIds = useCanvasStore((s) => s.markedSlideIds);
  const projectIsPublic = useCanvasStore((s) => s.projectIsPublic);
  const selectAllSlides = useCanvasStore((s) => s.selectAllSlides);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(projectTitle);
  const [copying, setCopying] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [visibilityBusy, setVisibilityBusy] = useState(false);

  useEffect(() => {
    setName(projectTitle);
  }, [projectTitle, open]);

  const commitName = () => {
    const next = name.trim() || tc("untitledCarousel");
    setName(next);
    if (next !== projectTitle) void rename(next);
  };

  const handleRatioChange = (ratio: RatioKey) => {
    const to = CANVAS_RATIOS[ratio];
    if (!to) return;
    const state = useCanvasStore.getState();
    const from = state.canvasDimensions;
    if (state.currentRatio === ratio) return;

    if (manager && (from.width !== to.width || from.height !== to.height)) {
      for (const slide of state.slides) {
        if (slide.id === state.currentSlideId) continue;
        state.updateSlideJSONById(slide.id, fitCanvasJSON(slide.canvasJSON, from, to));
      }
      manager.fitToFrame(from, to);
    }
    setCurrentRatio(ratio);
  };

  const handleMakeCopy = async () => {
    if (!currentProjectId) {
      const saved = await persist();
      if (!saved.success) {
        reportError(new Error(messages.errors.duplicateProject), messages.errors.duplicateProject);
        return;
      }
    }
    const id = useCanvasStore.getState().currentProjectId;
    if (!id) return;
    setCopying(true);
    try {
      const res = await duplicateProject(id);
      if (!res.success) {
        reportError(new Error(messages.errors.duplicateProject), messages.errors.duplicateProject);
        return;
      }
      setOpen(false);
      router.push(`/studio/editor?project=${res.projectId}`);
    } catch (err) {
      reportError(err, messages.errors.duplicateProject);
    } finally {
      setCopying(false);
    }
  };

  const handleQuickExport = async (
    format: QuickExportFormat,
    onlyMarked = false,
  ) => {
    if (exporting) return;
    setExporting(true);
    const loadingId = notify.loading(tn("exporting"));
    try {
      slidesController?.saveCurrent();
      const state = useCanvasStore.getState();
      const marked = new Set(state.markedSlideIds);
      const chosen = onlyMarked
        ? state.slides.filter((slide) => marked.has(slide.id))
        : state.slides;
      if (chosen.length === 0) {
        notify.dismiss(loadingId);
        return;
      }
      await quickExportSlides({
        slides: chosen.map((slide) => ({
          id: slide.id,
          canvasJSON: slide.canvasJSON,
        })),
        size: state.canvasDimensions,
        title: state.projectTitle,
        format,
      });
      notify.dismiss(loadingId);
      void pushMyNotification("exported", {
        projectId: state.currentProjectId ?? undefined,
        title: state.projectTitle,
      });
      setOpen(false);
    } catch (err) {
      notify.dismiss(loadingId);
      reportError(err, messages.errors.exportFailed);
    } finally {
      setExporting(false);
    }
  };

  const handleVisibility = async (next: boolean) => {
    if (visibilityBusy) return;
    setVisibilityBusy(true);
    try {
      let id = useCanvasStore.getState().currentProjectId;
      if (!id) {
        const saved = await persist();
        if (!saved.success || !("projectId" in saved) || !saved.projectId) {
          reportError(new Error(messages.errors.saveFirst), messages.errors.saveFirst);
          return;
        }
        id = saved.projectId;
      }
      const res = await setProjectPublic(id, next);
      if (res.success === false) {
        reportError(new Error(res.error), res.error);
        return;
      }
      useCanvasStore.getState().setProjectIsPublic(next);
      signalProjectVisibilityChanged();
      setOpen(false);
    } finally {
      setVisibilityBusy(false);
    }
  };

  const handleSave = async () => {
    commitName();
    const saved = await persist();
    if (saved.success) notify.success(tn("saved"));
    else notify.error(messages.errors.saveCarousel);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" className={ghostTrigger}>
          {t("file")}
          <ChevronDown className="size-3.5 opacity-70" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        sideOffset={8}
        className="w-[20rem] rounded-2xl p-1.5"
      >
        <div className="space-y-2 px-2 py-2">
          <label className="px-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {t("name")}
          </label>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={commitName}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitName();
                (event.target as HTMLInputElement).blur();
              }
              event.stopPropagation();
            }}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            className={cn(
              controlH,
              "box-border w-full rounded-md border-none bg-muted/40 px-3.5 text-[13px] font-normal text-foreground shadow-none outline-none hover:bg-muted/50 focus:bg-muted/50",
            )}
            placeholder={t("projectName")}
            aria-label={t("projectName")}
          />
          <p className="px-1 text-[12px] text-muted-foreground">
            {t("slidesMeta", {
              count: slides.length,
              width: canvasDimensions.width,
              height: canvasDimensions.height,
            })}
          </p>
        </div>

        <DropdownMenuSeparator className="bg-border/50" />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            className={cn(
              menuItem,
              "focus:bg-muted/50 data-[state=open]:bg-muted/50 [&_svg:not([class*='text-'])]:text-muted-foreground",
            )}
          >
            <Crop className="size-5" />
            {t("canvasSize")}
            <span className="ml-auto tabular-nums text-muted-foreground">{currentRatio}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent sideOffset={8} className="w-56 rounded-2xl p-1.5">
            {RATIOS.map((ratio) => {
              const size = CANVAS_RATIOS[ratio];
              const selected = currentRatio === ratio;
              return (
                <DropdownMenuItem
                  key={ratio}
                  className={cn(menuItem, selected && "bg-muted/40")}
                  onSelect={() => handleRatioChange(ratio)}
                >
                  <span className="min-w-0 flex-1 tabular-nums">{ratio}</span>
                  <span className="tabular-nums text-[12px] text-muted-foreground">
                    {size.width}×{size.height}
                  </span>
                  <Check
                    className={cn(
                      "size-3.5 shrink-0",
                      selected ? "opacity-100" : "opacity-0",
                    )}
                  />
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator className="bg-border/50" />

        <DropdownMenuItem asChild className={menuItem}>
          <Link href="/studio">
            <Plus className="size-5" />
            {t("newDesign")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className={menuItem}
          disabled={copying}
          onSelect={(event) => {
            event.preventDefault();
            void handleMakeCopy();
          }}
        >
          <Copy className="size-5" />
          {t("makeCopy")}
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-border/50" />

        <DropdownMenuItem
          className={menuItem}
          onSelect={(event) => {
            event.preventDefault();
            void handleSave();
          }}
        >
          <Save className="size-5" />
          {tc("save")}
          <kbd className="ml-auto font-mono text-[11px] text-muted-foreground">
            {formatShortcut("mod", "S")}
          </kbd>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            className={cn(
              menuItem,
              "focus:bg-muted/50 data-[state=open]:bg-muted/50 [&_svg:not([class*='text-'])]:text-muted-foreground",
            )}
            disabled={exporting}
          >
            {exporting ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <Download className="size-5" />
            )}
            {t("quickExport")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent sideOffset={8} className="w-48 rounded-2xl p-1.5">
            <p className="px-3 py-1.5 text-[11px] text-muted-foreground">{t("allSlides")}</p>
            {(["png", "jpeg", "pdf"] as const).map((format) => (
              <DropdownMenuItem
                key={format}
                className={menuItem}
                disabled={exporting}
                onSelect={(event) => {
                  event.preventDefault();
                  void handleQuickExport(format);
                }}
              >
                {te(format)}
              </DropdownMenuItem>
            ))}
            {markedSlideIds.length > 0 ? (
              <>
                <DropdownMenuSeparator className="bg-border/50" />
                <p className="px-3 py-1.5 text-[11px] text-muted-foreground">
                  {t("exportSelected", { n: markedSlideIds.length })}
                </p>
                {(["png", "jpeg", "pdf"] as const).map((format) => (
                  <DropdownMenuItem
                    key={`marked-${format}`}
                    className={menuItem}
                    disabled={exporting}
                    onSelect={(event) => {
                      event.preventDefault();
                      void handleQuickExport(format, true);
                    }}
                  >
                    {te(format)}
                  </DropdownMenuItem>
                ))}
              </>
            ) : null}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem className={menuItem} onSelect={selectAllSlides}>
          <SquareCheck className="size-5" />
          {t("selectAllSlides")}
        </DropdownMenuItem>
        <DropdownMenuItem
          className={menuItem}
          disabled={visibilityBusy}
          onSelect={(event) => {
            event.preventDefault();
            void handleVisibility(!projectIsPublic);
          }}
        >
          {projectIsPublic ? <Lock className="size-5" /> : <Globe className="size-5" />}
          {projectIsPublic ? t("makePrivate") : t("makePublic")}
        </DropdownMenuItem>
        {onShare ? (
          <DropdownMenuItem className={menuItem} onSelect={onShare}>
            <Share2 className="size-5" />
            {tc("share")}
          </DropdownMenuItem>
        ) : null}
        {onExport ? (
          <DropdownMenuItem className={menuItem} onSelect={onExport}>
            <Download className="size-5" />
            {tc("download")}
          </DropdownMenuItem>
        ) : null}

        {onHelp ? (
          <>
            <DropdownMenuSeparator className="bg-border/50" />
            <DropdownMenuItem className={menuItem} onSelect={onHelp}>
              <HelpCircle className="size-5" />
              {t("help")}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

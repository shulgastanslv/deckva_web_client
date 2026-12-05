"use client";

import React, { useRef, useState } from "react";
import type { FabricObject } from "fabric";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { ChevronUpIcon as ChevronUp } from "@/components/icons/chevron-up";
import { CopyPlusIcon as CopyPlus } from "@/components/icons/copy-plus";
import { DownloadIcon as Download } from "@/components/icons/download";
import { EraserIcon as Eraser } from "@/components/icons/eraser";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { EyeOffIcon as EyeOff } from "@/components/icons/eye-off";
import { FilePlusIcon as FilePlus } from "@/components/icons/file-plus";
import { HashIcon as Hash } from "@/components/icons/hash";
import { HandIcon as Hand } from "@/components/icons/hand";
import { LockIcon as Lock } from "@/components/icons/lock";
import { SearchIcon as Search } from "@/components/icons/search";
import { SquareIcon as Square } from "@/components/icons/square";
import { SquareCheckIcon as SquareCheck } from "@/components/icons/square-check";
import { FocusIcon as Focus } from "@/components/icons/focus";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { MousePointerIcon as MousePointer2 } from "@/components/icons/mouse-pointer";
import { PanelTopIcon as PanelTopClose } from "@/components/icons/panel-top";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { UnlockIcon as Unlock } from "@/components/icons/unlock";
import { UploadIcon as Upload } from "@/components/icons/upload";
import {
  FindReplacePanel,
  SlideNumberPanel,
} from "@/components/canvas/sidebar/tool-workspace";
import { useCanvasStore } from "@/store/useCanvasStore";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import type { FabricCanvasJSON } from "@/lib/types";
import { isLayerLocked, setLayerLocked, setLayerVisible } from "@/lib/canvas/layers";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { ClearCanvasButton } from "@/components/canvas/clear-canvas-button";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { useApplyTemplate } from "@/hooks/use-apply-template";
import {
  parseImportedTemplate,
  type ImportedTemplate,
} from "@/lib/templates/parse";
import { cn } from "@/lib/utils";
import { useSlides } from "@/hooks/use-slides";
import { useTranslations } from "next-intl";
import { JsonImportDialog } from "@/components/studio/json-import-dialog";
import { TooltipProvider } from "@/components/ui/tooltip";

const iconBtn =
  "size-9 shrink-0 rounded-md border-none text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground";

const menuItem =
  "gap-2 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

/** Keep submenu open on chrome clicks, but let inputs receive focus for typing. */
function keepSubmenuOpen(event: React.PointerEvent) {
  const target = event.target as HTMLElement | null;
  if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
  event.preventDefault();
}

function PageIcon({
  title,
  pressed,
  disabled,
  destructive,
  onClick,
  children,
}: {
  title: string;
  pressed?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <SidebarTip label={title} side="bottom">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        onClick={onClick}
        aria-label={title}
        aria-pressed={pressed}
        className={cn(
          iconBtn,
          pressed && "bg-muted/50 text-foreground",
          destructive && "hover:bg-destructive/10 hover:text-destructive",
        )}
      >
        {children}
      </Button>
    </SidebarTip>
  );
}

function selectionTarget(obj: FabricObject | null): FabricObject | null {
  if (!obj) return null;
  if (obj.type === "activeSelection") return null;
  return obj;
}

export function CanvasToolbar({
  onHideChrome,
  onFocus,
}: {
  onHideChrome?: () => void;
  onFocus?: () => void;
} = {}) {
  const t = useTranslations("editor.toolbar");
  const tc = useTranslations("common");
  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const { applyPayload } = useApplyTemplate();
  const importRef = useRef<HTMLInputElement>(null);
  const {
    currentSlideId,
    canGoPrev,
    canGoNext,
    canRemove,
    add,
    duplicate,
    remove,
    move,
  } = useSlides();

  const handActive = useCanvasStore((s) => s.handActive);
  const setHandActive = useCanvasStore((s) => s.setHandActive);
  const eraserActive = useCanvasStore((s) => s.eraserActive);
  const setEraserActive = useCanvasStore((s) => s.setEraserActive);
  const selectedObject = useCanvasStore((s) => s.selectedObject);
  const markedSlideIds = useCanvasStore((s) => s.markedSlideIds);
  const toggleMarkedSlide = useCanvasStore((s) => s.toggleMarkedSlide);
  const slideMarked = markedSlideIds.includes(currentSlideId);

  const [copied, setCopied] = useState(false);
  const [pendingImport, setPendingImport] = useState<ImportedTemplate | null>(null);
  const [importing, setImporting] = useState(false);
  const [jsonDraft, setJsonDraft] = useState<{ name: string; text: string } | null>(null);

  const target = selectionTarget(selectedObject);
  const targetHidden = target ? target.visible === false : false;
  const targetLocked = target ? isLayerLocked(target) : false;
  const selectActive = !handActive && !eraserActive;
  const handleExportJSON = async () => {
    if (!manager) return;
    try {
      const json = manager.io.exportAsJSON();
      const jsonString =
        typeof json === "string" ? json : JSON.stringify(json, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const title = useCanvasStore.getState().projectTitle.trim() || "slide";
      a.href = url;
      a.download = `${title.replace(/[^\w\-]+/g, "_").slice(0, 48) || "slide"}.json`;
      a.click();
      URL.revokeObjectURL(url);

      await navigator.clipboard.writeText(jsonString).catch(() => undefined);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      reportError(err, messages.errors.exportJson);
    }
  };

  const loadFirstIntoCurrent = async (canvasJSON: FabricCanvasJSON) => {
    if (!manager || !slidesController) return;
    await manager.loadState(canvasJSON);
    slidesController.saveCurrent({ thumbnail: true });
    useCanvasStore.getState().setDirty(true);
  };

  const handleImportJSON = async (file: File | undefined) => {
    if (!file || !manager || !slidesController) return;
    try {
      const text = await file.text();
      setJsonDraft({ name: file.name, text });
    } catch (err) {
      reportError(err, messages.errors.importJson);
    }
  };

  const confirmJsonImport = () => {
    if (!jsonDraft) return;
    try {
      const parsed = parseImportedTemplate(JSON.parse(jsonDraft.text) as unknown);
      if (!parsed.ok || parsed.template.slides.length === 0) {
        throw new Error(parsed.ok === false ? parsed.error : messages.errors.notCanvasJson);
      }
      setJsonDraft(null);
      if (parsed.template.slides.length === 1) {
        void loadFirstIntoCurrent(parsed.template.slides[0]!).catch((err) => {
          reportError(err, messages.errors.importJson);
        });
        return;
      }
      setPendingImport(parsed.template);
    } catch (err) {
      reportError(err, messages.errors.importJson);
    }
  };

  const closeImportDialog = () => {
    if (importing) return;
    setPendingImport(null);
  };

  const importFirstOnly = async () => {
    const first = pendingImport?.slides[0];
    if (!first) return;
    setImporting(true);
    try {
      await loadFirstIntoCurrent(first);
      setPendingImport(null);
    } catch (err) {
      reportError(err, messages.errors.importFirstSlide);
    } finally {
      setImporting(false);
    }
  };

  const importAllSlides = async () => {
    if (!pendingImport) return;
    setImporting(true);
    try {
      await applyPayload({
        aspectRatio: pendingImport.aspectRatio ?? useCanvasStore.getState().currentRatio,
        slides: pendingImport.slides,
        thumbnails: pendingImport.thumbnails,
        previewUrl: pendingImport.previewUrl,
      });
      setPendingImport(null);
    } catch (err) {
      reportError(err, messages.errors.importAllSlides);
    } finally {
      setImporting(false);
    }
  };

  const toggleHidden = () => {
    if (!manager || !target) return;
    manager.transact(() => setLayerVisible(target, targetHidden));
  };

  const toggleLocked = () => {
    if (!manager || !target) return;
    manager.transact(() => setLayerLocked(target, !targetLocked));
  };

  const slideCount = pendingImport?.slides.length ?? 0;

  return (
    <TooltipProvider delayDuration={300}>
    <div
      data-tour="editorToolbar"
      className="flex h-full w-full min-w-0 items-center justify-end gap-1 select-none"
    >
      <div className="flex min-w-0 items-center gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex items-center rounded-md p-0.5">
          
          <div className="hidden items-center md:flex">
            <PageIcon
              title={t("moveEarlier")}
              disabled={!canGoPrev}
              onClick={() => move("left")}
            >
              <ChevronUp className="size-5" />
            </PageIcon>
            <PageIcon
              title={t("moveLater")}
              disabled={!canGoNext}
              onClick={() => move("right")}
            >
              <ChevronDown className="size-5" />
            </PageIcon>
            <PageIcon
              title={target ? (targetHidden ? t("showObject") : t("hideObject")) : t("selectObjectToHide")}
              disabled={!target}
              pressed={targetHidden}
              onClick={toggleHidden}
            >
              {targetHidden ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </PageIcon>
            <PageIcon
            title={slideMarked ? t("unmarkSlide") : t("markSlide")}
            pressed={slideMarked}
            onClick={() => toggleMarkedSlide(currentSlideId)}
          >
            {slideMarked ? (
              <SquareCheck className="size-5" />
            ) : (
              <Square className="size-5" />
            )}
          </PageIcon>
            <PageIcon
              title={target ? (targetLocked ? t("unlockObject") : t("lockObject")) : t("selectObjectToLock")}
              disabled={!target}
              pressed={targetLocked}
              onClick={toggleLocked}
            >
              {targetLocked ? <Lock className="size-5" /> : <Unlock className="size-5" />}
            </PageIcon>
          </div>
          <PageIcon title={t("duplicateSlide")} onClick={() => void duplicate()}>
            <CopyPlus className="size-5" />
          </PageIcon>
          <PageIcon
            title={t("deleteSlide")}
            disabled={!canRemove}
            destructive
            onClick={() => void remove(currentSlideId)}
          >
            <Trash2 className="size-5" />
          </PageIcon>
          <PageIcon title={t("addSlide")} onClick={() => void add()}>
            <FilePlus className="size-5" />
          </PageIcon>
        </div>

        <input
          ref={importRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void handleImportJSON(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <DropdownMenu>
          <SidebarTip label={t("options")} side="bottom">
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={iconBtn}
                aria-label={t("canvasOptions")}
              >
                <MoreHorizontal className="size-5" />
              </Button>
            </DropdownMenuTrigger>
          </SidebarTip>
          <DropdownMenuContent align="end" sideOffset={8} className="w-72 rounded-2xl p-1.5">
            <DropdownMenuItem
              className={menuItem}
              onSelect={() => {
                setHandActive(false);
                setEraserActive(false);
              }}
            >
              <MousePointer2 className="size-5" />
              <span className="flex-1">{t("select")}</span>
              <kbd className="font-mono text-[11px] text-muted-foreground">V</kbd>
              <Check className={cn("size-5", selectActive ? "opacity-100" : "opacity-0")} />
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              onSelect={() => setHandActive(true)}
            >
              <Hand className="size-5" />
              <span className="flex-1">{t("hand")}</span>
              <kbd className="font-mono text-[11px] text-muted-foreground">H</kbd>
              <Check className={cn("size-5", handActive ? "opacity-100" : "opacity-0")} />
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              onSelect={() => setEraserActive(!eraserActive)}
            >
              <Eraser className="size-5" />
              <span className="flex-1">{t("eraser")}</span>
              <kbd className="font-mono text-[11px] text-muted-foreground">E</kbd>
              <Check className={cn("size-5", eraserActive ? "opacity-100" : "opacity-0")} />
            </DropdownMenuItem>

            {onFocus ? (
              <DropdownMenuItem className={menuItem} onSelect={onFocus}>
                <Focus className="size-5" />
                <span className="flex-1">{t("focusMode")}</span>
              </DropdownMenuItem>
            ) : null}

            <DropdownMenuSeparator className="bg-border/50 md:hidden" />
            <DropdownMenuItem
              className={cn(menuItem, "md:hidden")}
              disabled={!canGoPrev}
              onSelect={() => move("left")}
            >
              <ChevronUp className="size-5" />
              {t("moveEarlier")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(menuItem, "md:hidden")}
              disabled={!canGoNext}
              onSelect={() => move("right")}
            >
              <ChevronDown className="size-5" />
              {t("moveLater")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(menuItem, "md:hidden")}
              disabled={!target}
              onSelect={toggleHidden}
            >
              {targetHidden ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              {targetHidden ? t("showObject") : t("hideObject")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(menuItem, "md:hidden")}
              disabled={!target}
              onSelect={toggleLocked}
            >
              {targetLocked ? <Lock className="size-5" /> : <Unlock className="size-5" />}
              {targetLocked ? t("unlockObject") : t("lockObject")}
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-border/50" />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                className={cn(
                  menuItem,
                  "focus:bg-muted/50 data-[state=open]:bg-muted/50 [&_svg:not([class*='text-'])]:text-muted-foreground",
                )}
              >
                <Hash className="size-5" />
                {t("slideNumber")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-72 rounded-2xl p-3"
                onPointerDown={keepSubmenuOpen}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <SlideNumberPanel />
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                className={cn(
                  menuItem,
                  "focus:bg-muted/50 data-[state=open]:bg-muted/50 [&_svg:not([class*='text-'])]:text-muted-foreground",
                )}
              >
                <Search className="size-5" />
                {t("findReplace")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                sideOffset={8}
                className="w-80 rounded-2xl p-3"
                onPointerDown={keepSubmenuOpen}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <FindReplacePanel />
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSeparator className="bg-border/50" />

            <DropdownMenuItem
              className={menuItem}
              onSelect={() => void handleExportJSON()}
            >
              {copied ? <Check className="size-4 text-green-500" /> : <Download className="size-5" />}
              {copied ? t("exported") : t("exportJson")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              onSelect={() => importRef.current?.click()}
            >
              <Upload className="size-5" />
              {t("importJson")}
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-border/50" />

            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <span className="text-[13px] text-muted-foreground">{t("clearSlides")}</span>
              <ClearCanvasButton />
            </div>

            {onHideChrome ? (
              <>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem className={menuItem} onSelect={onHideChrome}>
                  <PanelTopClose className="size-5" />
                  <span className="flex-1">{t("hideBars")}</span>
                  <kbd className="font-mono text-[11px] text-muted-foreground">\</kbd>
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <JsonImportDialog
        open={jsonDraft !== null}
        fileName={jsonDraft?.name ?? ""}
        text={jsonDraft?.text ?? ""}
        onOpenChange={(open) => {
          if (!open) setJsonDraft(null);
        }}
        onImport={confirmJsonImport}
      />

      <Dialog open={pendingImport !== null} onOpenChange={(open) => !open && closeImportDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("importSlidesTitle")}</DialogTitle>
            <DialogDescription>
              {t("importSlidesBody", { count: slideCount })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-between">
            <Button
              variant="secondary"
 className="rounded-md border-none bg-muted/40 shadow-none hover:bg-muted/60"
              disabled={importing}
              onClick={closeImportDialog}
            >
              {tc("cancel")}
            </Button>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                variant="secondary"
 className="rounded-md border-none bg-muted/40 shadow-none hover:bg-muted/60"
                disabled={importing}
                onClick={() => void importFirstOnly()}
              >
                {t("firstSlide")}
              </Button>
              <Button
 className="rounded-md"
                disabled={importing}
                onClick={() => void importAllSlides()}
              >
                {t("allSlides")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </TooltipProvider>
  );
}

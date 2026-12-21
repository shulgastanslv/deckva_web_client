"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth/auth-modal";
import { ExportModal } from "@/components/export/export-modal";
import { CarouselPreviewDialog } from "@/components/infinity/carousel-preview-dialog";
import { DownloadIcon as Download } from "@/components/icons/download";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { LinkIcon as Link } from "@/components/icons/link";
import { ShareWorkDialog } from "@/components/studio/share-work-dialog";
import {
  infinityChromeH,
  infinityChromeIcon,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import { InfinityBrandKitMenu } from "@/components/infinity/brand-kit-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CanvasSaveCloud } from "@/components/infinity/canvas-save-cloud";
import { InfinityKeyboardShortcutsMenu } from "@/components/infinity/keyboard-shortcuts-menu";
import { PanelLeftOpenIcon as PanelLeftOpen } from "@/components/icons/panel-left-open";
import Logo from "@/components/logo/logo";
import { useInfinityManager } from "@/context/infinity-canvas";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import {
  isUntitledCanvasTitle,
  localizedCanvasTitle,
} from "@/lib/studio/canvas-title";
import { useInfinityCanvas } from "@/hooks/use-infinity-canvas";
import { getOwnCarouselPublishState } from "@/actions/public-feed";
import { listCarouselSlideObjects } from "@/lib/studio/carousel-groups";
import { useBusEvent } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { cn } from "@/lib/utils";

const menuItem =
  "cursor-pointer rounded-md px-2 py-2 text-[13px] font-normal focus:bg-muted/50";

const menuItemDisabled =
  "cursor-default rounded-md px-3 py-2 text-[13px] font-normal text-muted-foreground opacity-60";

const shortcutClass = "ml-8 text-muted-foreground";

const headerControlH = infinityChromeH;
const headerControlSize = infinityChromeSize;
const headerIconClass = infinityChromeIcon;

const chromeCluster =
  "pointer-events-auto flex items-center gap-1 rounded-md border-0 bg-background px-1 py-0.5 shadow-sm transition-opacity duration-300 ease-out delay-100 dark:shadow-none";

const ghostBtn =
  "rounded-md border-none bg-transparent shadow-none text-muted-foreground hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground";

export function Header({
  className,
  chatOpen,
  onToggleChat,
}: {
  className?: string;
  chatOpen?: boolean;
  onToggleChat?: () => void;
}) {
  const router = useRouter();
  const manager = useInfinityManager();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chromeDimmed, setChromeDimmed] = useState(false);
  const { status } = useSession();
  const t = useTranslations("infinity.header");
  const tc = useTranslations("common");

  const canvasId = useInfinityStore((s) => s.canvasId);
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const isDirty = useInfinityStore((s) => s.isDirty);
  const canUndo = useInfinityStore((s) => s.canUndo);
  const canRedo = useInfinityStore((s) => s.canRedo);
  const exportOpen = useInfinityStore((s) => s.exportOpen);
  const setExportOpen = useInfinityStore((s) => s.setExportOpen);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const zoom = useInfinityStore((s) => s.viewport.zoom);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const { rename, persist, remove } = useInfinityCanvas();
  const [name, setName] = useState(canvasTitle);
  const nameRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const signedIn = status === "authenticated";
  const hasSelection = selectionKind !== "none";
  const isPublic = useInfinityStore((s) => s.isPublic);
  const hasCarousel = (() => {
    void documentEpoch;
    return Boolean(manager && listCarouselSlideObjects(manager).length > 0);
  })();
  const [shareReady, setShareReady] = useState(false);

  useEffect(() => {
    if (!canvasId || !signedIn || !isPublic) {
      setShareReady(false);
      return;
    }
    let cancelled = false;
    void getOwnCarouselPublishState({ canvasId }).then((state) => {
      if (cancelled) return;
      setShareReady(Boolean(state.success && state.works.length > 0));
    });
    return () => {
      cancelled = true;
    };
  }, [canvasId, signedIn, isPublic, documentEpoch]);

  useBusEvent("publicFeed", () => {
    if (!canvasId || !signedIn || !isPublic) {
      setShareReady(false);
      return;
    }
    void getOwnCarouselPublishState({ canvasId }).then((state) => {
      setShareReady(Boolean(state.success && state.works.length > 0));
    });
  });
  const mod =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform)
      ? "⌘"
      : "Ctrl";

  useEffect(() => {
    const stripped = stripSelectedObjectHint(canvasTitle) || canvasTitle;
    setName(localizedCanvasTitle(stripped, tc("untitledCarousel")));
  }, [canvasTitle, tc]);

  useEffect(() => {
    setChromeDimmed(true);
    const id = window.setTimeout(() => setChromeDimmed(false), 420);
    return () => window.clearTimeout(id);
  }, [zoom]);

  const commitName = () => {
    const next = name.trim() || tc("untitledCarousel");
    setName(next);
    if (isUntitledCanvasTitle(next) && isUntitledCanvasTitle(canvasTitle)) {
      setName(tc("untitledCarousel"));
      return;
    }
    if (next !== canvasTitle) void rename(next);
  };

  const requireAuth = (open: () => void) => {
    if (status !== "authenticated") {
      setIsAuthModalOpen(true);
      return;
    }
    open();
  };

  const goHome = () => {
    router.push("/studio");
  };

  const focusCanvas = () => {
    nameRef.current?.focus();
    nameRef.current?.select();
  };

  const newCanvas = async () => {
    if (busy) return;
    requireAuth(() => {
      void (async () => {
        setBusy(true);
        try {
          if (isDirty) await persist();
          router.push("/studio");
        } finally {
          setBusy(false);
        }
      })();
    });
  };

  const removeCanvas = async () => {
    if (!canvasId || busy) return;
    requireAuth(() => {
      void (async () => {
        setBusy(true);
        try {
          const result = await remove(canvasId);
          if (!result.success) return;
          useInfinityStore.getState().reset();
          router.push("/studio");
        } finally {
          setBusy(false);
        }
      })();
    });
  };

  const importImages = async (files: FileList | null) => {
    if (!files?.length || !manager) return;
    const vp = manager.getViewport();
    const left = (-vp.panX + 160) / vp.zoom;
    const top = (-vp.panY + 160) / vp.zoom;
    const { placeImageFilesOnCanvas } = await import(
      "@/lib/infinity/place-image-files"
    );
    await placeImageFilesOnCanvas(manager, files, { left, top });
    if (importRef.current) importRef.current.value = "";
  };

  return (
    <>
      <header
        className={cn(
          "pointer-events-none absolute inset-x-0 top-2 z-20 flex h-11 items-center justify-between gap-1.5 bg-transparent px-2 select-none sm:gap-2 sm:px-3",
          className,
        )}
      >
        <div
          className={cn(
            chromeCluster,
            "min-w-0",
            chromeDimmed ? "opacity-45 delay-0" : "opacity-100",
          )}
        >
          <input
            ref={importRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => void importImages(e.target.files)}
          />

          {onToggleChat && !chatOpen ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                headerControlH,
                infinityChromeText,
                ghostBtn,
                "gap-1.5 px-2 transition-[background-color,opacity] duration-200 delay-75 sm:px-2.5",
              )}
              aria-label={t("toggleChat")}
              onClick={onToggleChat}
            >
              <PanelLeftOpen className={headerIconClass} />
              <span className="hidden sm:inline">{t("toggleChat")}</span>
            </Button>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  headerControlSize,
                  ghostBtn,
                  "shrink-0 outline-none transition-[background-color,opacity] duration-200 delay-75 focus-visible:ring-2 focus-visible:ring-ring/20",
                )}
                aria-label={t("logoMenu")}
              >
                <Logo width={30} height={30} href="" className="block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className="min-w-56 rounded-md p-1.5"
            >
              <DropdownMenuItem className={menuItem} onSelect={goHome}>
                {t("home")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={menuItem}
                onSelect={() => void newCanvas()}
              >
                {t("newCanvas")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(menuItem, !canvasId && "opacity-50")}
                disabled={!canvasId || busy}
                onSelect={() => void removeCanvas()}
              >
                {t("deleteCanvas")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => setHistoryOpen(true)}
              >
                {t("localHistory")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={menuItem}
                onSelect={() => importRef.current?.click()}
              >
                {t("importImages")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={cn(menuItem, !canUndo && menuItemDisabled)}
                disabled={!canUndo}
                onSelect={() => manager?.undo()}
              >
                <span className="flex-1">{tc("undo")}</span>
                <span className={shortcutClass}>{mod} Z</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(menuItem, !canRedo && menuItemDisabled)}
                disabled={!canRedo}
                onSelect={() => manager?.redo()}
              >
                <span className="flex-1">{tc("redo")}</span>
                <span className={shortcutClass}>{mod} ⇧ Z</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(menuItem, !hasSelection && menuItemDisabled)}
                disabled={!hasSelection}
                onSelect={() => void manager?.duplicateSelection()}
              >
                <span className="flex-1">{t("duplicateSelection")}</span>
                <span className={shortcutClass}>{mod} D</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={menuItem}
                onSelect={() => manager?.zoomToFit()}
              >
                <span className="flex-1">{t("zoomToFit")}</span>
                <span className={shortcutClass}>⇧ 1</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => manager?.zoomBy(1.1)}
              >
                <span className="flex-1">{t("zoomIn")}</span>
                <span className={shortcutClass}>{mod} +</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => manager?.zoomBy(0.9)}
              >
                <span className="flex-1">{t("zoomOut")}</span>
                <span className={shortcutClass}>{mod} −</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <input
            ref={nameRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className={cn(
              headerControlH,
              infinityChromeText,
              "min-w-0 max-w-[5.5rem] truncate rounded-md border-none px-2 font-normal text-foreground shadow-none outline-none transition-[background-color,opacity] duration-200 delay-75 placeholder:text-muted-foreground hover:bg-muted/50 sm:max-w-[14rem] sm:px-2.5",
            )}
            placeholder={t("untitled")}
            aria-label={t("untitled")}
          />

          <CanvasSaveCloud
            persist={persist}
            isDirty={isDirty}
            buttonClassName={headerControlSize}
            iconClassName={headerIconClass}
          />
          <InfinityKeyboardShortcutsMenu
            side="bottom"
            triggerClassName={headerControlSize}
          />
        </div>

        <div className={cn(chromeCluster, "gap-1 sm:gap-2")}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="sm"
                className={cn(
                  headerControlH,
                  infinityChromeText,
                  "gap-1.5 px-2.5 font-normal",
                )}
                aria-label={tc("share")}
              >
                <Link className={headerIconClass} />
                <span className="hidden sm:inline">{tc("share")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-max min-w-0 rounded-2xl p-1.5"
            >
              {hasCarousel && shareReady ? (
                <DropdownMenuItem
                  className={cn(menuItem, "gap-2")}
                  onSelect={() =>
                    requireAuth(() => {
                      if (canvasId) setShareOpen(true);
                    })
                  }
                >
                  <Link className={headerIconClass} />
                  {t("shareLink")}
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem
                className={cn(menuItem, "gap-2")}
                onSelect={() => setPreviewOpen(true)}
              >
                <Eye className={headerIconClass} />
                {t("preview")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(menuItem, "gap-2")}
                onSelect={() => setExportOpen(true)}
              >
                <Download className={headerIconClass} />
                {tc("export")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {signedIn ? (
            <div className="hidden md:block">
              <StudioUserNav variant="header" />
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                headerControlH,
                infinityChromeText,
                ghostBtn,
                "px-2.5 transition-[background-color,opacity] duration-200 delay-75",
              )}
              onClick={() => setIsAuthModalOpen(true)}
            >
              {tc("signIn")}
            </Button>
          )}

          <InfinityBrandKitMenu
            triggerClassName={cn(headerControlH, ghostBtn)}
          />
        </div>
      </header>

      <ExportModal open={exportOpen} onOpenChange={setExportOpen} />
      <CarouselPreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} />
      {shareOpen && canvasId ? (
        <ShareWorkDialog
          target={{ source: "canvas", id: canvasId }}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
      <AuthModal isOpen={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
    </>
  );
}

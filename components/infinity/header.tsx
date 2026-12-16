"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { AuthModal } from "@/components/auth/auth-modal";
import { ExportModal } from "@/components/export/export-modal";
import {
  infinityChromeH,
  infinityChromeIcon,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import { InfinityKeyboardShortcutsMenu } from "@/components/infinity/keyboard-shortcuts-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { CloudIcon as Cloud } from "@/components/icons/cloud";
import { DownloadIcon as Download } from "@/components/icons/download";
import { PanelRightIcon as PanelRight } from "@/components/icons/panel-right";
import { PanelRightCloseIcon as PanelRightClose } from "@/components/icons/panel-right-close";
import Logo from "@/components/logo/logo";
import { useInfinityManager } from "@/context/infinity-canvas";
import { useInfinityCanvas } from "@/hooks/use-infinity-canvas";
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
  const [showExport, setShowExport] = useState(false);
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
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const zoom = useInfinityStore((s) => s.viewport.zoom);
  const { rename, persist, remove } = useInfinityCanvas();
  const [name, setName] = useState(canvasTitle);
  const nameRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const signedIn = status === "authenticated";
  const hasSelection = selectionKind !== "none";
  const mod =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform)
      ? "⌘"
      : "Ctrl";

  useEffect(() => {
    setName(canvasTitle);
  }, [canvasTitle]);

  useEffect(() => {
    setChromeDimmed(true);
    const id = window.setTimeout(() => setChromeDimmed(false), 420);
    return () => window.clearTimeout(id);
  }, [zoom]);

  const commitName = () => {
    const next = name.trim() || tc("untitledCarousel");
    setName(next);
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
    let left = (-vp.panX + 160) / vp.zoom;
    let top = (-vp.panY + 160) / vp.zoom;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const url = URL.createObjectURL(file);
      try {
        await manager.addImageFromUrl(url, left, top);
        left += 40;
        top += 40;
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    if (importRef.current) importRef.current.value = "";
  };

  return (
    <>
      <header
        className={cn(
          "pointer-events-none absolute inset-x-0 top-2 z-20 flex h-11 items-center justify-between gap-2 bg-transparent px-3 select-none",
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
              <DropdownMenuItem className={menuItem} onSelect={focusCanvas}>
                {t("canvas")}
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
                onSelect={() => toast.message(t("localHistorySoon"))}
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
              "min-w-0 max-w-[9rem] truncate rounded-md border-none hover:bg-muted/50 px-2.5 font-normal text-foreground shadow-none outline-none transition-[background-color,opacity] duration-200 delay-75 placeholder:text-muted-foreground sm:max-w-[14rem]",
            )}
            placeholder={t("untitled")}
            aria-label={t("untitled")}
          />

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              headerControlSize,
              "rounded-md transition-opacity duration-200 delay-75 hover:opacity-80",
              isDirty
                ? "text-sky-600 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-400"
                : "text-muted-foreground",
            )}
            title={isDirty ? t("unsaved") : t("saved")}
            aria-label={isDirty ? t("unsaved") : t("saved")}
            onClick={() => void persist()}
          >
            <Cloud className={headerIconClass} />
          </Button>
        </div>

        <div
          className={cn(
            chromeCluster,
            "gap-2",
          )}
        >
          <InfinityKeyboardShortcutsMenu
            triggerClassName={cn(headerControlSize, ghostBtn)}
          />

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              headerControlH,
              infinityChromeText,
              ghostBtn,
              "gap-1.5 px-2.5 transition-[background-color,opacity] duration-200 delay-75",
            )}
            onClick={() => requireAuth(() => setShowExport(true))}
          >
            <Download className={headerIconClass} />
            <span className="hidden sm:inline">{tc("export")}</span>
            <ChevronDown className="size-3 stroke-[1.5] text-muted-foreground" />
          </Button>

          {signedIn ? (
            <StudioUserNav variant="header" />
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

          {onToggleChat ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                headerControlH,
                infinityChromeText,
                ghostBtn,
                "gap-1.5 px-2.5 transition-[background-color,opacity] duration-200 delay-75",
              )}
              aria-label={t("toggleChat")}
              aria-pressed={chatOpen}
              onClick={onToggleChat}
            >
              {chatOpen ? (
                <PanelRightClose className={headerIconClass} />
              ) : (
                <PanelRight className={headerIconClass} />
              )}
              <span>{t("toggleChat")}</span>
            </Button>
          ) : null}
        </div>
      </header>

      <AuthModal isOpen={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
      <ExportModal
        open={showExport}
        onOpenChange={setShowExport}
        onNeedAuth={() => {
          setShowExport(false);
          setIsAuthModalOpen(true);
        }}
        onExportPng={() => {
          const safe = (canvasTitle || "canvas")
            .trim()
            .replace(/[^\w\-]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 48);
          manager?.exportCanvas(`${safe || "canvas"}.png`);
        }}
      />
    </>
  );
}

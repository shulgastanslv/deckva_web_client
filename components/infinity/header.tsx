"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createProject, deleteProject } from "@/actions/projects";
import { AuthModal } from "@/components/auth/auth-modal";
import { ExportModal } from "@/components/export/export-modal";
import {
  infinityChromeH,
  infinityChromeIcon,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import { InfinityKeyboardShortcutsMenu } from "@/components/infinity/keyboard-shortcuts-menu";
import { PublishCommunityDialog } from "@/components/studio/publish-community-dialog";
import { ShareModal } from "@/components/studio/share-modal";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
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
import { CloudUploadIcon as CloudUpload } from "@/components/icons/cloud-upload";
import { DownloadIcon as Download } from "@/components/icons/download";
import { PanelRightIcon as PanelRight } from "@/components/icons/panel-right";
import { PanelRightCloseIcon as PanelRightClose } from "@/components/icons/panel-right-close";
import Logo from "@/components/logo/logo";
import { useInfinityManager } from "@/context/infinity-canvas";
import { useInfinityProject } from "@/hooks/use-infinity-project";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const menuItem =
  "cursor-pointer rounded-md px-2 py-2.5 text-[13px] font-normal focus:bg-muted/50";

const menuItemDisabled =
  "cursor-default rounded-md px-3 py-2.5 text-[13px] font-normal text-muted-foreground opacity-60";

const shortcutClass = "ml-8 text-muted-foreground";

const headerControlH = infinityChromeH;
const headerControlSize = infinityChromeSize;
const headerIconClass = infinityChromeIcon;

const chromeCluster =
  "pointer-events-auto flex items-center gap-1 rounded-md bg-white px-1 py-0.5 transition-opacity duration-300 ease-out delay-100 dark:bg-white/10 dark:backdrop-blur-md";

/** Light: muted wash; dark: frosted glass over the canvas. */
const chromeSurface =
  "bg-muted/30 text-foreground hover:bg-muted/50 dark:bg-white/10 dark:text-foreground dark:backdrop-blur-md dark:hover:bg-white/16 dark:[&_svg]:text-foreground";

const chromeSurfaceOpen =
  "data-[state=open]:bg-muted/50 dark:data-[state=open]:bg-white/16";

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
  const [showShare, setShowShare] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chromeDimmed, setChromeDimmed] = useState(false);
  const { status } = useSession();
  const t = useTranslations("infinity.header");
  const tc = useTranslations("common");

  const projectId = useInfinityStore((s) => s.projectId);
  const projectTitle = useInfinityStore((s) => s.projectTitle);
  const isDirty = useInfinityStore((s) => s.isDirty);
  const canUndo = useInfinityStore((s) => s.canUndo);
  const canRedo = useInfinityStore((s) => s.canRedo);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const zoom = useInfinityStore((s) => s.viewport.zoom);
  const { rename, persist } = useInfinityProject();
  const [name, setName] = useState(projectTitle);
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
    setName(projectTitle);
  }, [projectTitle]);

  useEffect(() => {
    setChromeDimmed(true);
    const id = window.setTimeout(() => setChromeDimmed(false), 420);
    return () => window.clearTimeout(id);
  }, [zoom]);

  const commitName = () => {
    const next = name.trim() || tc("untitledCarousel");
    setName(next);
    if (next !== projectTitle) void rename(next);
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

  const focusProject = () => {
    nameRef.current?.focus();
    nameRef.current?.select();
  };

  const newProject = async () => {
    if (busy) return;
    requireAuth(() => {
      void (async () => {
        setBusy(true);
        try {
          if (isDirty) await persist();
          const created = await createProject({
            title: tc("untitledCarousel"),
            aspectRatio: "4:5",
            width: 1080,
            height: 1350,
            slidesCount: 1,
          });
          if (!created.success) {
            toast.error(t("saveFailed"));
            return;
          }
          router.push(`/studio/editor?project=${created.projectId}`);
        } finally {
          setBusy(false);
        }
      })();
    });
  };

  const removeProject = async () => {
    if (!projectId || busy) return;
    requireAuth(() => {
      void (async () => {
        setBusy(true);
        try {
          const result = await deleteProject(projectId);
          if (!result.success) {
            toast.error(t("deleteFailed"));
            return;
          }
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
                  "shrink-0 rounded-md outline-none transition-[background-color,opacity] duration-200 delay-75 focus-visible:ring-2 focus-visible:ring-ring/20",
                  chromeSurfaceOpen,
                  "data-[state=open]:opacity-100",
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
              <DropdownMenuItem className={menuItem} onSelect={focusProject}>
                {t("project")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={menuItem}
                onSelect={() => void newProject()}
              >
                {t("newProject")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(menuItem, !projectId && "opacity-50")}
                disabled={!projectId || busy}
                onSelect={() => void removeProject()}
              >
                {t("deleteProject")}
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
              "rounded-md text-muted-foreground transition-opacity duration-200 delay-75 hover:opacity-80",
            )}
            title={isDirty ? t("unsaved") : t("saved")}
            aria-label={isDirty ? t("unsaved") : t("saved")}
            onClick={() => void persist()}
          >
            {isDirty ? (
              <CloudUpload className={headerIconClass} />
            ) : (
              <Cloud className={headerIconClass} />
            )}
          </Button>
        </div>

        <div
          className={cn(
            chromeCluster,
            "gap-2",
            chromeDimmed ? "opacity-45 delay-0" : "opacity-100",
          )}
        >
          {onToggleChat ? (
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className={cn(
                headerControlSize,
                "rounded-md border-none shadow-none transition-[background-color,opacity] duration-200 delay-75",
                chromeSurface,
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
            </Button>
          ) : null}

          <InfinityKeyboardShortcutsMenu
            triggerClassName={cn(
              headerControlSize,
              chromeSurface,
              "text-foreground",
            )}
          />

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={cn(
              headerControlH,
              infinityChromeText,
              "gap-1.5 rounded-md border-none px-2.5 shadow-none transition-[background-color,opacity] duration-200 delay-75",
              chromeSurface,
            )}
            onClick={() => requireAuth(() => setShowExport(true))}
          >
            <Download className={headerIconClass} />
            <span className="hidden sm:inline">{tc("export")}</span>
            <ChevronDown className="size-3 stroke-[1.5] text-muted-foreground" />
          </Button>

          {signedIn ? (
            <StudioUserNav
              showName={false}
              onCommunity={() => requireAuth(() => setShowPublish(true))}
            />
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className={cn(
                headerControlH,
                infinityChromeText,
                "rounded-md border-none px-2.5 shadow-none transition-[background-color,opacity] duration-200 delay-75",
                chromeSurface,
              )}
              onClick={() => setIsAuthModalOpen(true)}
            >
              {tc("signIn")}
            </Button>
          )}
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
          const safe = (projectTitle || "canvas")
            .trim()
            .replace(/[^\w\-]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 48);
          manager?.exportCanvas(`${safe || "canvas"}.png`);
        }}
        onShareLink={() => requireAuth(() => setShowShare(true))}
        onPublishCommunity={() => requireAuth(() => setShowPublish(true))}
      />
      <ShareModal
        open={showShare}
        onOpenChange={setShowShare}
        onNeedAuth={() => {
          setShowShare(false);
          setIsAuthModalOpen(true);
        }}
      />
      <PublishCommunityDialog
        open={showPublish}
        onOpenChange={setShowPublish}
        onAuthRequired={() => setIsAuthModalOpen(true)}
      />
    </>
  );
}

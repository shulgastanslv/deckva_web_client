"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createProject, deleteProject } from "@/actions/projects";
import { AuthModal } from "@/components/auth";
import { PublishCommunityDialog } from "@/components/publish-community-dialog";
import { ShareModal } from "@/components/share-modal";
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
import { FileIcon as File } from "@/components/icons/file";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LinkIcon as Link } from "@/components/icons/link";
import { ShareIcon as Share } from "@/components/icons/share";
import Logo from "@/components/logo/logo";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import { useInfinityProject } from "@/hooks/use-infinity-project";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const menuItem =
  "cursor-pointer rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

const menuItemDisabled =
  "cursor-default rounded-md px-3 py-2.5 text-[13px] font-normal text-muted-foreground opacity-60";

const shortcutClass = "ml-8 text-muted-foreground";

export function Header({ className }: { className?: string }) {
  const router = useRouter();
  const manager = useInfinityManager();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const { status } = useSession();
  const t = useTranslations("infinity.header");
  const tc = useTranslations("common");

  const projectId = useInfinityStore((s) => s.projectId);
  const projectTitle = useInfinityStore((s) => s.projectTitle);
  const isDirty = useInfinityStore((s) => s.isDirty);
  const canUndo = useInfinityStore((s) => s.canUndo);
  const canRedo = useInfinityStore((s) => s.canRedo);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const { rename, persist } = useInfinityProject();
  const [name, setName] = useState(projectTitle);
  const nameRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const signedIn = status === "authenticated";
  const hasSelection = selectionKind !== "none";
  const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
    ? "⌘"
    : "Ctrl";

  useEffect(() => {
    setName(projectTitle);
  }, [projectTitle]);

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
          "pointer-events-none absolute inset-x-0 top-0 z-20 flex h-14 items-center gap-2 bg-transparent px-4 select-none",
          className,
        )}
      >
        <div className="pointer-events-auto flex min-w-0 flex-1 items-center gap-2">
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
                className="shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                aria-label={t("logoMenu")}
              >
                <Logo width={32} height={32} href="" className="block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className="min-w-56 rounded-2xl p-1.5"
            >
              <DropdownMenuItem className={menuItem} onSelect={goHome}>
                {t("home")}
              </DropdownMenuItem>
              <DropdownMenuItem className={menuItem} onSelect={focusProject}>
                {t("project")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem className={menuItem} onSelect={() => void newProject()}>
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
            className="h-9 min-w-0 max-w-[10rem] truncate rounded-md border-none bg-transparent px-1.5 text-[14px] font-normal text-foreground shadow-none outline-none hover:bg-muted/40 focus:bg-muted/40 sm:max-w-[16rem]"
            placeholder={t("untitled")}
            aria-label={t("untitled")}
          />

          <Button
            type="button"
            variant="ghost"
            className="h-9 gap-0.5 rounded-md px-1.5 text-muted-foreground"
            aria-label={t("fileMenu")}
          >
            <File className="size-4 stroke-[1.5]" />
            <ChevronDown className="size-3 stroke-[1.5]" />
          </Button>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="rounded-md"
            title={isDirty ? t("unsaved") : t("saved")}
            aria-label={isDirty ? t("unsaved") : t("saved")}
            onClick={() => void persist()}
          >
            {isDirty ? (
              <CloudUpload className={cn(menuIconClass, "text-muted-foreground")} />
            ) : (
              <Cloud className={cn(menuIconClass, "text-muted-foreground")} />
            )}
          </Button>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="gap-1.5 rounded-md bg-muted/40 hover:bg-muted/60"
              >
                <Share className={menuIconClass} />
                <span className="hidden sm:inline">{tc("share")}</span>
                <ChevronDown className="size-3.5 stroke-[1.5] text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="min-w-52 rounded-2xl p-1.5"
            >
              <DropdownMenuItem
                className={cn(menuItem, "gap-2.5")}
                onSelect={() => requireAuth(() => setShowShare(true))}
              >
                <Link className={menuIconClass} />
                {t("shareLink")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(menuItem, "gap-2.5")}
                onSelect={() => requireAuth(() => setShowPublish(true))}
              >
                <Globe className={menuIconClass} />
                {t("publishCommunity")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {signedIn ? (
            <StudioUserNav
              onCommunity={() => requireAuth(() => setShowPublish(true))}
            />
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className="rounded-md bg-muted/40 hover:bg-muted/60"
              onClick={() => setIsAuthModalOpen(true)}
            >
              {tc("signIn")}
            </Button>
          )}
        </div>
      </header>

      <AuthModal
        isOpen={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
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

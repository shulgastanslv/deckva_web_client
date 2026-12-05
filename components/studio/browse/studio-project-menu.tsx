"use client";

import { useState } from "react";
import { ExternalLinkIcon as OpenInNew } from "@/components/icons/external-link";
import { ArrowUndoIcon as Restore } from "@/components/icons/arrow-undo";
import { CheckIcon as Check } from "@/components/icons/check";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { DownloadIcon as Download } from "@/components/icons/download";
import { FolderInputIcon as FolderInput } from "@/components/icons/folder-input";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LockIcon as Lock } from "@/components/icons/lock";
import { SquareCheckIcon as SquareCheck } from "@/components/icons/square-check";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { StarIcon as Star } from "@/components/icons/star";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { useTranslations } from "next-intl";

import { moveProjectToFolder } from "@/actions/folders";
import {
  patchStudioProjectFolderInCache,
  removeStudioProjectFromCache,
  useUserFolders,
} from "@/lib/studio/queries";
import {
  getProjectById,
  permanentlyDeleteProjects,
  restoreProjects,
  trashProjects,
  duplicateProject,
  setProjectPublic,
  toggleSaveProject,
  updateProjectTitle,
  type ProjectListItem,
} from "@/actions/projects";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  quickExportSlides,
  type QuickExportFormat,
} from "@/lib/export/quick-export";
import { messages } from "@/lib/messages";
import { notify } from "@/lib/notify";
import { pushMyNotification } from "@/lib/notifications/client";
import { signalProjectVisibilityChanged } from "@/lib/studio/queries";
import { reportError } from "@/lib/report-error";

const itemClass =
  "cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

export function StudioProjectMenu({
  project,
  inTrash = false,
  onChanged,
  onSelectAll,
}: {
  project: ProjectListItem;
  inTrash?: boolean;
  onChanged: () => void;
  onSelectAll?: () => void;
}) {
  const t = useTranslations("studio.projectMenu");
  const te = useTranslations("dialogs.export");
  const tn = useTranslations("notify");
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [draft, setDraft] = useState(project.title);
  const folders = useUserFolders(open && !inTrash).data?.folders ?? [];

  const refreshLists = () => {
    onChanged();
    window.dispatchEvent(new CustomEvent("core:projects-changed"));
    window.dispatchEvent(new CustomEvent("core:community-changed"));
    window.dispatchEvent(new CustomEvent("studio:folders-changed"));
  };

  const commitRename = async () => {
    const next = draft.trim();
    setRenaming(false);
    if (!next || next === project.title) return;
    await updateProjectTitle(project.id, next);
    refreshLists();
  };

  const moveTo = async (folderId: string | null) => {
    patchStudioProjectFolderInCache(queryClient, project.id, folderId);
    const result = await moveProjectToFolder(project.id, folderId);
    refreshLists();
    if (!result.success) return;
  };

  const openInNewTab = () => {
    window.open(`/studio/editor?project=${project.id}`, "_blank", "noopener,noreferrer");
  };

  const handleQuickExport = async (format: QuickExportFormat) => {
    if (exporting) return;
    setExporting(true);
    const loadingId = notify.loading(tn("exporting"));
    try {
      const res = await getProjectById(project.id);
      if (!res.success) {
        throw new Error(messages.errors.loadProject);
      }
      const { project: detail } = res;
      await quickExportSlides({
        slides: detail.slides.map((slide) => ({
          id: slide.id,
          canvasJSON: slide.canvasJSON,
        })),
        size: { width: detail.width, height: detail.height },
        title: detail.title,
        format,
      });
      notify.dismiss(loadingId);
      void pushMyNotification("exported", {
        projectId: detail.id,
        title: detail.title,
      });
      setOpen(false);
    } catch (err) {
      notify.dismiss(loadingId);
      reportError(err, messages.errors.exportFailed);
    } finally {
      setExporting(false);
    }
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setRenaming(false);
        if (next) setDraft(project.title);
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
 className="size-8 rounded-full border-none bg-muted text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground data-[state=open]:bg-muted/60 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100"
          onClick={(event) => event.stopPropagation()}
        >
          <MoreHorizontal className="size-5" />
          <span className="sr-only">{t("more")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-56 rounded-2xl p-1.5"
        onClick={(event) => event.stopPropagation()}
      >
        {inTrash ? (
          <>
            <DropdownMenuItem
              className={itemClass}
              onClick={async () => {
                removeStudioProjectFromCache(queryClient, project.id);
                await restoreProjects([project.id]);
                refreshLists();
              }}
            >
              <Restore className="size-4 text-muted-foreground" />
              {t("restore")}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1.5 bg-border/50" />
            <DropdownMenuItem
              variant="destructive"
              className={itemClass}
              onClick={async () => {
                removeStudioProjectFromCache(queryClient, project.id);
                await permanentlyDeleteProjects([project.id]);
                refreshLists();
              }}
            >
              <Trash2 className="size-5" />
              {t("deleteForever")}
            </DropdownMenuItem>
          </>
        ) : (
          <>
            {renaming ? (
              <div className="px-1 py-1">
                <Input
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void commitRename();
                    }
                    if (e.key === "Escape") setRenaming(false);
                  }}
                  className="rounded-md border-none bg-muted/40 px-3 text-[13px] shadow-none focus-visible:ring-2 focus-visible:ring-ring/20"
                />
              </div>
            ) : (
              <DropdownMenuItem
                className={itemClass}
                onSelect={(e) => {
                  e.preventDefault();
                  setRenaming(true);
                }}
              >
                <Pencil className="size-4 text-muted-foreground" />
                {t("rename")}
              </DropdownMenuItem>
            )}

            <DropdownMenuItem className={itemClass} onClick={openInNewTab}>
              <OpenInNew className="size-4 text-muted-foreground" />
              {t("openInNewTab")}
            </DropdownMenuItem>

            {onSelectAll ? (
              <DropdownMenuItem className={itemClass} onClick={onSelectAll}>
                <SquareCheck className="size-4 text-muted-foreground" />
                {t("selectAll")}
              </DropdownMenuItem>
            ) : null}

            <DropdownMenuItem
              className={itemClass}
              onClick={async () => {
                const next = !project.isPublic;
                const res = await setProjectPublic(project.id, next);
                if (res.success === false) {
                  reportError(new Error(res.error), res.error);
                  return;
                }
                signalProjectVisibilityChanged();
                refreshLists();
              }}
            >
              {project.isPublic ? (
                <Lock className="size-4 text-muted-foreground" />
              ) : (
                <Globe className="size-4 text-muted-foreground" />
              )}
              {project.isPublic ? t("makePrivate") : t("makePublic")}
            </DropdownMenuItem>

            <DropdownMenuItem
              className={itemClass}
              onClick={async () => {
                await duplicateProject(project.id);
                refreshLists();
              }}
            >
              <Copy className="size-4 text-muted-foreground" />
              {t("duplicate")}
            </DropdownMenuItem>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={itemClass} disabled={exporting}>
                {exporting ? (
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                ) : (
                  <Download className="size-4 text-muted-foreground" />
                )}
                {t("quickExport")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-[140px] rounded-2xl p-1.5">
                {(["png", "jpeg", "pdf"] as const).map((format) => (
                  <DropdownMenuItem
                    key={format}
                    className={itemClass}
                    disabled={exporting}
                    onSelect={(event) => {
                      event.preventDefault();
                      void handleQuickExport(format);
                    }}
                  >
                    {te(format)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuItem
              className={itemClass}
              onClick={async () => {
                await toggleSaveProject(project.id);
                refreshLists();
              }}
            >
              <Star className="size-4 text-muted-foreground" />
              {project.isSaved ? t("unstar") : t("star")}
            </DropdownMenuItem>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={itemClass}>
                <FolderInput className="size-4 text-muted-foreground" />
                {t("moveToFolder")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-[180px] rounded-2xl p-1.5">
                <DropdownMenuItem
                  className={itemClass}
                  onClick={() => void moveTo(null)}
                >
                  {!project.folderId ? (
                    <Check className="size-3.5" />
                  ) : (
                    <span className="size-3.5" />
                  )}
                  {t("noFolder")}
                </DropdownMenuItem>
                {folders.map((folder) => (
                  <DropdownMenuItem
                    key={folder.id}
                    className={itemClass}
                    onClick={() => void moveTo(folder.id)}
                  >
                    {project.folderId === folder.id ? (
                      <Check className="size-3.5" />
                    ) : (
                      <span className="size-3.5" />
                    )}
                    <span className="truncate">{folder.name}</span>
                  </DropdownMenuItem>
                ))}
                {folders.length === 0 ? (
                  <p className="px-3 py-2 text-[12px] text-muted-foreground">
                    {t("createFolderFirst")}
                  </p>
                ) : null}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSeparator className="my-1.5 bg-border/50" />

            <DropdownMenuItem
              variant="destructive"
              className={itemClass}
              onClick={async () => {
                removeStudioProjectFromCache(queryClient, project.id);
                await trashProjects([project.id]);
                refreshLists();
              }}
            >
              <Trash2 className="size-5" />
              {t("delete")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

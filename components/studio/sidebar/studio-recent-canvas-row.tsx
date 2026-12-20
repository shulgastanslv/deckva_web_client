"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  usePinCanvasMutation,
  useRenameCanvasMutation,
  useTrashCanvasMutation,
} from "@/lib/studio/mutation-hooks";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { PinIcon as Pin } from "@/components/icons/pin";
import { PinOffIcon as PinOff } from "@/components/icons/pin-off";
import { ShareIcon as Share } from "@/components/icons/share";
import { TrashIcon as Trash } from "@/components/icons/trash";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { cn } from "@/lib/utils";
import { emitCanvasesChanged } from "@/store/events";

import { RecentCanvasPreview } from "@/components/studio/sidebar/studio-recent-canvas-preview";
import { ShareWorkDialog } from "@/components/studio/share-work-dialog";
import {
  canvasEditorPath,
  copyCanvasLink,
  menuIcon,
  menuItem,
  menuShell,
} from "@/components/studio/sidebar/studio-recent-canvases-chrome";

export function RecentCanvasRow({
  id,
  title,
  pinned,
  active,
  onRenamed,
  onPinned,
  onDeleted,
}: {
  id: string;
  title: string;
  pinned: boolean;
  active: boolean;
  onRenamed: (id: string, title: string) => void;
  onPinned: (id: string, pinned: boolean) => void;
  onDeleted: (id: string) => void;
}) {
  const tMenu = useTranslations("studio.canvasMenu");
  const tBrowse = useTranslations("studio.browse");
  const tShare = useTranslations("share");
  const router = useRouter();
  const [hoverOpen, setHoverOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(title);
  const [busy, setBusy] = useState(false);
  const renameMutation = useRenameCanvasMutation();
  const pinMutation = usePinCanvasMutation();
  const trashMutation = useTrashCanvasMutation();

  const commitRename = async () => {
    const next = draft.trim() || title;
    setRenaming(false);
    if (next === title) {
      setDraft(title);
      return;
    }
    setBusy(true);
    try {
      const result = await renameMutation.mutateAsync({ id, title: next });
      onRenamed(id, result.title);
      emitCanvasesChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : tMenu("rename"));
      setDraft(title);
    } finally {
      setBusy(false);
    }
  };

  const togglePin = async () => {
    setBusy(true);
    try {
      const result = await pinMutation.mutateAsync({ id, pinned: !pinned });
      onPinned(id, result.pinned);
      emitCanvasesChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : tMenu("pin"));
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await copyCanvasLink(id);
      toast.success(tMenu("linkCopied"));
    } catch {
      toast.error(tMenu("copyLink"));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await trashMutation.mutateAsync(id);
      onDeleted(id);
      emitCanvasesChanged();
      if (active) router.push("/studio");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : tMenu("delete"));
    } finally {
      setBusy(false);
    }
  };

  if (renaming) {
    return (
      <div className="flex h-10 items-center rounded-md px-1">
        <input
          autoFocus
          value={draft}
          disabled={busy}
          aria-label={tMenu("rename")}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => void commitRename()}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              (e.target as HTMLInputElement).blur();
            }
            if (e.key === "Escape") {
              setDraft(title);
              setRenaming(false);
            }
          }}
          className="h-9 w-full min-w-0 rounded-md bg-muted/40 px-3 text-[14px] font-normal text-foreground outline-none"
        />
      </div>
    );
  }

  return (
    <HoverCard
      open={hoverOpen && !menuOpen}
      onOpenChange={setHoverOpen}
      openDelay={280}
      closeDelay={80}
    >
      <div
        className={cn(
          "group flex h-10 items-center gap-0.5 rounded-md pr-1 transition-colors",
          active
            ? "bg-muted/60 text-foreground"
            : "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
        )}
      >
        <HoverCardTrigger asChild>
          <Link
            href={canvasEditorPath(id)}
            className="flex min-w-0 flex-1 items-center gap-2 truncate px-3 text-[14px] font-normal"
          >
            {pinned ? (
              <Pin className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
            ) : null}
            <span className="min-w-0 truncate">{title}</span>
          </Link>
        </HoverCardTrigger>

        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={busy}
              aria-label={tMenu("more")}
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-opacity hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/20",
                menuOpen
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100",
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="size-5 stroke-[1.5]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="right"
            sideOffset={8}
            className={menuShell}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => void togglePin()}
            >
              {pinned ? (
                <PinOff className={menuIcon} />
              ) : (
                <Pin className={menuIcon} />
              )}
              {pinned ? tMenu("unpin") : tMenu("pin")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => {
                setDraft(title);
                setRenaming(true);
              }}
            >
              <Pencil className={menuIcon} />
              {tMenu("rename")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => setShareOpen(true)}
            >
              <Share className={menuIcon} />
              {tMenu("share")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => void copyLink()}
            >
              <Copy className={menuIcon} />
              {tShare("editorLink")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className={cn(menuItem, "text-destructive focus:text-destructive")}
              disabled={busy}
              onSelect={() => void remove()}
            >
              <Trash className={menuIcon} />
              {tBrowse("moveToTrash")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <HoverCardContent
        side="right"
        align="start"
        sideOffset={10}
        className="w-auto rounded-xl border-0 bg-popover p-1.5 shadow-sm ring-0 dark:border-0"
      >
        {hoverOpen && !menuOpen ? <RecentCanvasPreview canvasId={id} /> : null}
      </HoverCardContent>
      {shareOpen && (
        <ShareWorkDialog target={{ source: "canvas", id }} onClose={() => setShareOpen(false)} />
      )}
    </HoverCard>
  );
}

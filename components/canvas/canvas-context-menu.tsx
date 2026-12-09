"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon as ArrowRight } from "@/components/icons/arrow-right";
import { ClipboardIcon as ClipboardPaste } from "@/components/icons/clipboard";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { CopyPlusIcon as CopyPlus } from "@/components/icons/copy-plus";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { EyeOffIcon as EyeOff } from "@/components/icons/eye-off";
import { GroupIcon as Group } from "@/components/icons/group";
import { LockIcon as Lock } from "@/components/icons/lock";
import { UnlockIcon as Unlock } from "@/components/icons/unlock";
import { PaintbrushIcon as Paintbrush } from "@/components/icons/paintbrush";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { UngroupIcon as Ungroup } from "@/components/icons/ungroup";
import { ActiveSelection, type FabricObject } from "fabric";
import { useTranslations } from "next-intl";
import {
  BringForwardIcon,
  SendBackwardIcon,
} from "@/components/canvas/layer-order-icons";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { formatShortcut } from "@/lib/keyboard/platform";
import {
  hasRememberedSelection,
  pasteRemembered,
  rememberSelection,
} from "@/lib/canvas/clipboard";
import { canUngroup, groupSelection, ungroupSelection } from "@/lib/canvas/group";
import {
  isLayerLocked,
  isUserLayer,
  layerLabel,
  moveLayerStep,
  setLayerLocked,
  setLayerName,
  setLayerVisible,
  type LayerObject,
} from "@/lib/canvas/layers";
import { openEditorPanel } from "@/lib/canvas/editor-panel";
import { moveSelectionToSlide } from "@/lib/canvas/move-to-slide";
import type { CanvasManager } from "@/lib/canvas/manager";
import {
  copyStyleFromSelection,
  hasCopiedStyle,
  pasteObjectStyle,
} from "@/lib/canvas/style-clipboard";
import { useCanvasStore } from "@/store/useCanvasStore";
import { cn } from "@/lib/utils";

type ContextOpt = { e: Event; target?: FabricObject | null };

type MenuState = {
  x: number;
  y: number;
  canPaste: boolean;
};

type Editable = FabricObject & { isEditing?: boolean; exitEditing?: () => void };

function isMenuTarget(obj: FabricObject | null | undefined): obj is FabricObject {
  return Boolean(obj && isUserLayer(obj));
}

function stepOrder(manager: CanvasManager, where: "forward" | "backward"): boolean {
  const canvas = manager.canvas;
  const active = canvas.getActiveObject();
  if (!active) return false;

  if (active.type !== "activeselection") {
    return moveLayerStep(canvas, active, where);
  }

  const members = canvas.getActiveObjects().slice();
  canvas.discardActiveObject();
  const rank = new Map(canvas.getObjects().map((obj, index) => [obj, index]));
  const ordered = [...members].sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0));
  const sequence = where === "forward" ? ordered.reverse() : ordered;
  let changed = false;
  for (const obj of sequence) {
    if (moveLayerStep(canvas, obj, where)) changed = true;
  }
  if (members.length > 1) {
    canvas.setActiveObject(new ActiveSelection(members, { canvas }));
  } else if (members[0]) {
    canvas.setActiveObject(members[0]);
  }
  return changed || members.length > 1;
}

function Item({
  label,
  shortcut,
  disabled,
  destructive,
  onSelect,
  children,
}: {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left text-[13px] font-normal",
        "hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-40",
        destructive
          ? "text-destructive hover:bg-destructive/10"
          : "text-foreground",
      )}
    >
      {children}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {shortcut ? (
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{shortcut}</span>
      ) : null}
    </button>
  );
}


export function CanvasContextMenu() {
  const t = useTranslations("editor.contextMenu");
  const tc = useTranslations("common");
  const manager = useCanvasManager();
  const slides = useSlidesController();
  const slideList = useCanvasStore((s) => s.slides);
  const currentSlideId = useCanvasStore((s) => s.currentSlideId);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const renameTarget = useRef<FabricObject | null>(null);
  const skipRename = useRef(false);

  const nextSlideId = (() => {
    const index = slideList.findIndex((slide) => slide.id === currentSlideId);
    if (index < 0) return null;
    return slideList[index + 1]?.id ?? null;
  })();

  useEffect(() => {
    if (!manager) return;
    const canvas = manager.canvas as unknown as {
      on(name: string, handler: (opt: ContextOpt) => void): void;
      off(name: string, handler: (opt: ContextOpt) => void): void;
      getActiveObject(): FabricObject | undefined;
      getActiveObjects(): FabricObject[];
      setActiveObject(obj: FabricObject): void;
      discardActiveObject(): void;
      requestRenderAll(): void;
      findTarget?(e: Event): FabricObject | undefined;
    };

    const open = (opt: ContextOpt) => {
      const native = opt.e as MouseEvent;
      if (manager.crop.active) {
        native.preventDefault();
        return;
      }

      const editing = canvas.getActiveObject() as Editable | undefined;
      const target = isMenuTarget(opt.target) ? opt.target : null;
      if (editing?.isEditing && (!target || target === editing)) return;

      native.preventDefault();
      if (editing?.isEditing) editing.exitEditing?.();

      if (target) {
        const members = canvas.getActiveObjects();
        const already = canvas.getActiveObject() === target || members.includes(target);
        if (!already) {
          canvas.setActiveObject(target);
          canvas.requestRenderAll();
        }
      } else {
        canvas.discardActiveObject();
        canvas.requestRenderAll();
      }

      setRenaming(false);
      renameTarget.current = null;
      setShift({ x: 0, y: 0 });
      setMenu({
        x: native.clientX,
        y: native.clientY,
        canPaste: hasRememberedSelection(),
      });
    };

    canvas.on("contextmenu", open);
    return () => canvas.off("contextmenu", open);
  }, [manager]);

  useEffect(() => {
    if (!menu) return;
    const onPointer = (event: PointerEvent) => {
      if (panelRef.current?.contains(event.target as Node)) return;
      setMenu(null);
      setRenaming(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      skipRename.current = true;
      setMenu(null);
      setRenaming(false);
    };
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onPointer, true);
    return () => {
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onPointer, true);
    };
  }, [menu]);

  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!menu || !el) return;
    const rect = el.getBoundingClientRect();
    const dx = Math.min(0, window.innerWidth - 8 - rect.right) + Math.max(0, 8 - rect.left);
    const dy = Math.min(0, window.innerHeight - 8 - rect.bottom) + Math.max(0, 8 - rect.top);
    if (dx !== 0 || dy !== 0) setShift({ x: dx, y: dy });
  }, [menu, renaming]);

  if (!menu || !manager || typeof document === "undefined") return null;

  const canvas = manager.canvas;
  const selected = canvas.getActiveObjects().filter(isUserLayer);
  const single = selected.length === 1 ? selected[0]! : null;
  const active = canvas.getActiveObject();
  const hasSelection = selected.length > 0;
  const canGroup = selected.length >= 2;
  const canBreakGroup = canUngroup(active);
  const styleCopied = hasCopiedStyle();
  const locked = hasSelection && selected.every((obj) => isLayerLocked(obj));
  const hidden = hasSelection && selected.every((obj) => obj.visible === false);

  const close = () => {
    setMenu(null);
    setRenaming(false);
  };

  const run = (fn: () => boolean | void) => {
    manager.transact(fn);
    close();
  };

  const commitRename = () => {
    const obj = renameTarget.current;
    if (skipRename.current || !obj) {
      skipRename.current = false;
      return;
    }
    const prev = ((obj as LayerObject).swibpName ?? "").trim();
    const next = draft.trim();
    if (next === prev) {
      close();
      return;
    }
    manager.transact(() => setLayerName(obj, next));
    close();
  };

  const startRename = () => {
    if (!single) return;
    skipRename.current = false;
    renameTarget.current = single;
    setDraft((single as LayerObject).swibpName ?? "");
    setRenaming(true);
  };

  return createPortal(
    <div
      ref={panelRef}
      role="menu"
      data-slot="dropdown-menu-content"
      data-canvas-context-menu=""
      className="fixed z-50 w-64 rounded-2xl border-0 bg-popover p-1.5 text-popover-foreground shadow-sm dark:border dark:border-border/50"
      style={{ left: menu.x + shift.x, top: menu.y + shift.y }}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => {
        if ((event.target as HTMLElement).closest("input")) return;
        event.preventDefault();
      }}
    >
      {renaming && single ? (
        <input
          autoFocus
          aria-label={t("layerName")}
          value={draft}
          placeholder={layerLabel(single)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitRename}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Enter") {
              event.preventDefault();
              (event.target as HTMLInputElement).blur();
            } else if (event.key === "Escape") {
              event.preventDefault();
              skipRename.current = true;
              close();
            }
          }}
          className="h-10 w-full rounded-md border-none bg-muted/40 px-3.5 text-[13px] font-normal text-foreground shadow-none outline-none"
        />
      ) : (
        <>
          <Item
            label={t("moveForward")}
            disabled={!hasSelection}
            onSelect={() => run(() => stepOrder(manager, "forward"))}
          >
            <BringForwardIcon />
          </Item>
          <Item
            label={t("moveBack")}
            disabled={!hasSelection}
            onSelect={() => run(() => stepOrder(manager, "backward"))}
          >
            <SendBackwardIcon />
          </Item>
          <div className="my-1.5 h-px bg-border/50" />
          <Item
            label={tc("copy")}
            shortcut={formatShortcut("mod", "C")}
            disabled={!hasSelection}
            onSelect={() => {
              rememberSelection(canvas);
              close();
            }}
          >
            <Copy className="size-5" />
          </Item>
          <Item
            label={tc("paste")}
            shortcut={formatShortcut("mod", "V")}
            disabled={!menu.canPaste}
            onSelect={() => {
              close();
              void pasteRemembered(canvas);
            }}
          >
            <ClipboardPaste className="size-5" />
          </Item>
          <Item
            label={tc("duplicate")}
            shortcut={formatShortcut("mod", "D")}
            disabled={!hasSelection}
            onSelect={() => {
              manager.objects.duplicateSelected();
              close();
            }}
          >
            <CopyPlus className="size-5" />
          </Item>
          <div className="my-1.5 h-px bg-border/50" />
          <Item
            label={tc("group")}
            shortcut={formatShortcut("mod", "G")}
            disabled={!canGroup}
            onSelect={() => run(() => groupSelection(manager.canvas))}
          >
            <Group className="size-5 stroke-[1.5]" />
          </Item>
          <Item
            label={canBreakGroup && (active as { swibpRole?: string } | null)?.swibpRole === "code"
              ? t("breakCodeBlock")
              : tc("ungroup")}
            shortcut={formatShortcut("mod", "shift", "G")}
            disabled={!canBreakGroup}
            onSelect={() => run(() => ungroupSelection(manager.canvas))}
          >
            <Ungroup className="size-5 stroke-[1.5]" />
          </Item>
          <div className="my-1.5 h-px bg-border/50" />
          <Item
            label={t("copyStyle")}
            shortcut={formatShortcut("mod", "shift", "C")}
            disabled={!hasSelection}
            onSelect={() => {
              copyStyleFromSelection(canvas);
              close();
            }}
          >
            <Paintbrush className="size-5 stroke-[1.5]" />
          </Item>
          <Item
            label={t("pasteStyle")}
            shortcut={formatShortcut("mod", "shift", "V")}
            disabled={!hasSelection || !styleCopied}
            onSelect={() => run(() => pasteObjectStyle(manager.canvas))}
          >
            <ClipboardPaste className="size-5 stroke-[1.5]" />
          </Item>
          <div className="my-1.5 h-px bg-border/50" />
          <Item
            label={locked ? tc("unlock") : tc("lock")}
            disabled={!hasSelection}
            onSelect={() =>
              run(() => {
                for (const obj of selected) setLayerLocked(obj, !locked);
              })
            }
          >
            {locked ? <Unlock className="size-5" /> : <Lock className="size-5" />}
          </Item>
          <Item
            label={hidden ? t("show") : t("hide")}
            disabled={!hasSelection}
            onSelect={() =>
              run(() => {
                for (const obj of selected) setLayerVisible(obj, hidden);
                if (!hidden) canvas.discardActiveObject();
              })
            }
          >
            {hidden ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
          </Item>
          <Item label={t("rename")} disabled={!single} onSelect={startRename}>
            <Pencil className="size-5" />
          </Item>
          <Item
            label={t("moveToNextSlide")}
            disabled={!hasSelection || nextSlideId == null || !slides}
            onSelect={() => {
              if (!slides || nextSlideId == null) return;
              close();
              void moveSelectionToSlide({
                manager,
                slides,
                targetId: nextSlideId,
                fromSide: "right",
              });
            }}
          >
            <ArrowRight className="size-5" />
          </Item>
          <Item
            label={t("openInChat")}
            disabled={!hasSelection}
            onSelect={() => {
              close();
              openEditorPanel("ai");
            }}
          >
            <Sparkles className="size-5 stroke-[1.5]" />
          </Item>
          <div className="my-1.5 h-px bg-border/50" />
          <Item
            label={tc("delete")}
            shortcut="Del"
            destructive
            disabled={!hasSelection}
            onSelect={() => run(() => manager.objects.deleteSelected())}
          >
            <Trash2 className="size-5" />
          </Item>
        </>
      )}
    </div>,
    document.body,
  );
}

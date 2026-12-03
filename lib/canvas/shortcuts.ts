import type { CanvasManager } from "./manager";
import type { SlidesController } from "./slides";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { useCanvasStore } from "@/store/useCanvasStore";
import { clampZoom } from "@/components/canvas/zoom-controls";
import {
  canCopySelection,
  hasRememberedSelection,
  pasteClipboardText,
  pasteImageFiles,
  pasteImageUrl,
  pasteRemembered,
  rememberSelection,
} from "./clipboard";
import { canUngroup, groupSelection, ungroupSelection } from "./group";
import { copyStyleFromSelection, hasCopiedStyle, pasteObjectStyle } from "./style-clipboard";
import {
  CANVAS_CLIPBOARD_MARKER,
  CANVAS_CLIPBOARD_MIME,
  classifyClipboardText,
  imageFilesFromClipboard,
  imageUrlFromHtml,
} from "./clipboard-content";

function isTypingTarget(el: Element | null): boolean {
  if (!el) return false;
  return (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT" ||
    (el as HTMLElement).isContentEditable
  );
}

function isEditingCanvasText(manager: CanvasManager): boolean {
  const active = manager.getActiveObject();
  return Boolean(active && "isEditing" in active && active.isEditing);
}

function hasOpenOverlay(): boolean {
  return Boolean(
    document.querySelector(
      "[role='dialog'][data-state='open'], [data-slot='select-content'], [data-slot='dropdown-menu-content'], [data-slot='popover-content']",
    ),
  );
}

function hasDomTextSelection(): boolean {
  const selection = window.getSelection();
  return Boolean(selection && !selection.isCollapsed && selection.toString().length > 0);
}

function nudgeSelection(manager: CanvasManager, dx: number, dy: number): boolean {
  const active = manager.getActiveObject();
  if (!active) return false;
  if (active.lockMovementX && active.lockMovementY) return false;

  const nextLeft = active.lockMovementX ? (active.left ?? 0) : (active.left ?? 0) + dx;
  const nextTop = active.lockMovementY ? (active.top ?? 0) : (active.top ?? 0) + dy;
  active.set({ left: nextLeft, top: nextTop });
  active.setCoords();
  manager.canvas.requestRenderAll();
  manager.commit();
  return true;
}

export function bindKeyboardShortcuts(
  manager: CanvasManager,
  slides: SlidesController,
  target: Window = window,
): () => void {
  let suppressClipboard = false;

  const stepSlide = (dir: 1 | -1) => {
    if (dir < 0) void slides.prev();
    else void slides.next();
  };

  const handleCopy = (e: ClipboardEvent) => {
    if (suppressClipboard) return;
    if (isTypingTarget(document.activeElement) || isEditingCanvasText(manager)) return;
    if (!canCopySelection(manager.canvas) || hasDomTextSelection()) return;
    if (!e.clipboardData) return;

    e.preventDefault();
    rememberSelection(manager.canvas);
    e.clipboardData.setData("text/plain", CANVAS_CLIPBOARD_MARKER);
    try {
      e.clipboardData.setData(CANVAS_CLIPBOARD_MIME, CANVAS_CLIPBOARD_MARKER);
    } catch {
      // text/plain marker is enough for paste inside the editor
    }
  };

  const handleCut = (e: ClipboardEvent) => {
    if (suppressClipboard) return;
    if (isTypingTarget(document.activeElement) || isEditingCanvasText(manager)) return;
    if (!canCopySelection(manager.canvas) || hasDomTextSelection()) return;
    if (!e.clipboardData) return;

    e.preventDefault();
    rememberSelection(manager.canvas);
    e.clipboardData.setData("text/plain", CANVAS_CLIPBOARD_MARKER);
    try {
      e.clipboardData.setData(CANVAS_CLIPBOARD_MIME, CANVAS_CLIPBOARD_MARKER);
    } catch {
      // text/plain marker is enough
    }
    manager.objects.deleteSelected();
    manager.commit();
  };

  const handlePaste = (e: ClipboardEvent) => {
    if (suppressClipboard) return;
    if (isTypingTarget(document.activeElement) || isEditingCanvasText(manager)) return;

    const data = e.clipboardData;
    if (!data) {
      if (!hasRememberedSelection()) return;
      e.preventDefault();
      void pasteRemembered(manager.canvas);
      return;
    }

    const images = imageFilesFromClipboard(data.files, data.items);
    if (images.length > 0) {
      e.preventDefault();
      void pasteImageFiles(manager.objects, images).catch((error) => {
        reportError(error, messages.errors.pasteImage);
      });
      return;
    }

    const kind = classifyClipboardText(
      data.getData("text/plain"),
      data.getData(CANVAS_CLIPBOARD_MIME) === CANVAS_CLIPBOARD_MARKER,
    );

    if (kind.kind === "objects") {
      if (!hasRememberedSelection()) return;
      e.preventDefault();
      void pasteRemembered(manager.canvas);
      return;
    }

    if (kind.kind === "image-url") {
      e.preventDefault();
      void pasteImageUrl(manager.objects, kind.url);
      return;
    }

    if (kind.kind === "text") {
      e.preventDefault();
      pasteClipboardText(manager.objects, kind.text);
      return;
    }

    const htmlUrl = imageUrlFromHtml(data.getData("text/html"));
    if (htmlUrl) {
      e.preventDefault();
      void pasteImageUrl(manager.objects, htmlUrl);
      return;
    }

    if (hasRememberedSelection()) {
      e.preventDefault();
      void pasteRemembered(manager.canvas);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isTypingTarget(document.activeElement)) return;
    if (isEditingCanvasText(manager)) return;
    if (hasOpenOverlay()) return;

    const active = manager.getActiveObject();
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const store = useCanvasStore.getState();

    // Escape — deselect (crop / overlays handled elsewhere first).
    if (e.key === "Escape" && !mod && !e.altKey) {
      if (manager.crop.active) return;
      if (store.eraserActive) return;
      if (active) {
        e.preventDefault();
        manager.canvas.discardActiveObject();
        manager.canvas.requestRenderAll();
        store.setSelectedObject(null);
      }
      return;
    }

    // Ctrl/⌘+Alt+C and Ctrl/⌘+Alt+V center the selection. Don't also copy or paste.
    if (mod && e.altKey && (key === "c" || key === "v")) {
      suppressClipboard = true;
      window.setTimeout(() => {
        suppressClipboard = false;
      }, 0);
    }

    // Zoom — Figma-like ⌘/Ctrl + / − / 0
    if (mod && !e.altKey && (key === "=" || key === "+" || e.key === "Add")) {
      e.preventDefault();
      store.setZoom(clampZoom(store.zoom + (e.shiftKey ? 25 : 10)));
      return;
    }

    if (mod && !e.altKey && (key === "-" || key === "_" || e.key === "Subtract")) {
      e.preventDefault();
      store.setZoom(clampZoom(store.zoom - (e.shiftKey ? 25 : 10)));
      return;
    }

    if (mod && !e.altKey && !e.shiftKey && key === "0") {
      e.preventDefault();
      store.setZoom(100);
      return;
    }

    if (key === "delete" || key === "backspace") {
      e.preventDefault();
      manager.objects.deleteSelected();
      return;
    }

    if (mod && key === "d") {
      e.preventDefault();
      manager.objects.duplicateSelected();
      return;
    }

    if (mod && key === "x" && !e.shiftKey && !e.altKey) {
      // Prefer native `cut` event; fall back if the browser skipped it.
      if (!canCopySelection(manager.canvas)) return;
      e.preventDefault();
      rememberSelection(manager.canvas);
      manager.objects.deleteSelected();
      manager.commit();
      return;
    }

    if (mod && key === "z" && !e.shiftKey) {
      e.preventDefault();
      void manager.undo();
      return;
    }

    if (mod && (key === "y" || (key === "z" && e.shiftKey))) {
      e.preventDefault();
      void manager.redo();
      return;
    }

    if (mod && e.altKey && key === "h" && active) {
      e.preventDefault();
      manager.grid.centerObject(active, "horizontal");
      manager.commit();
      return;
    }

    if (mod && e.altKey && key === "v" && active) {
      e.preventDefault();
      manager.grid.centerObject(active, "vertical");
      manager.commit();
      return;
    }

    if (mod && e.altKey && key === "c" && active) {
      e.preventDefault();
      manager.grid.centerObject(active, "both");
      manager.commit();
      return;
    }

    if (mod && key === "g") {
      e.preventDefault();
      if (e.shiftKey) {
        if (canUngroup(active)) manager.transact(() => ungroupSelection(manager.canvas));
      } else if (manager.canvas.getActiveObjects().length >= 2) {
        manager.transact(() => groupSelection(manager.canvas));
      }
      return;
    }

    if (mod && e.shiftKey && key === "c") {
      e.preventDefault();
      copyStyleFromSelection(manager.canvas);
      return;
    }

    if (mod && e.shiftKey && key === "v") {
      e.preventDefault();
      if (hasCopiedStyle()) manager.transact(() => pasteObjectStyle(manager.canvas));
      return;
    }

    // Arrow nudge (selection) or slide step (empty canvas).
    // ⌘/Ctrl+Arrow always steps slides. Shift = 10px nudge.
    if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown"
    ) {
      const dirX = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      const dirY = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;

      if (mod) {
        e.preventDefault();
        stepSlide(dirX < 0 || dirY < 0 ? -1 : 1);
        return;
      }

      if (active && !e.altKey) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        nudgeSelection(manager, dirX * step, dirY * step);
        return;
      }

      if (!e.altKey && !e.shiftKey) {
        e.preventDefault();
        stepSlide(dirX < 0 || dirY < 0 ? -1 : 1);
        return;
      }
    }

    // Plain tool / place shortcuts (no modifiers).
    if (mod || e.altKey || e.shiftKey || e.repeat) return;

    if (key === "v") {
      e.preventDefault();
      store.setHandActive(false);
      store.setEraserActive(false);
      return;
    }

    if (key === "h") {
      e.preventDefault();
      store.toggleHand();
      return;
    }

    if (key === "e") {
      e.preventDefault();
      store.setEraserActive(!store.eraserActive);
      return;
    }

    if (key === "t") {
      e.preventDefault();
      store.setHandActive(false);
      store.setEraserActive(false);
      manager.objects.addParagraph();
      return;
    }

    if (key === "r") {
      e.preventDefault();
      store.setHandActive(false);
      store.setEraserActive(false);
      manager.objects.addRectangle();
      return;
    }

    if (key === "o") {
      e.preventDefault();
      store.setHandActive(false);
      store.setEraserActive(false);
      manager.objects.addEllipse();
      return;
    }

    if (key === "l") {
      e.preventDefault();
      store.setHandActive(false);
      store.setEraserActive(false);
      manager.objects.addLine();
      return;
    }
  };

  target.addEventListener("keydown", handleKeyDown);
  target.addEventListener("copy", handleCopy);
  target.addEventListener("cut", handleCut);
  target.addEventListener("paste", handlePaste);
  return () => {
    target.removeEventListener("keydown", handleKeyDown);
    target.removeEventListener("copy", handleCopy);
    target.removeEventListener("cut", handleCut);
    target.removeEventListener("paste", handlePaste);
  };
}

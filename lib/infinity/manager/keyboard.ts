import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { isTypingTarget } from "@/lib/infinity/manager-chrome";

export function onKeyDown(mgr: InfinityManager, event: KeyboardEvent) {
    if (isTypingTarget(event.target)) return;

    if (event.code === "Space" && !event.repeat) {
      event.preventDefault();
      mgr.spacePan = true;
      mgr.syncInteraction();
      return;
    }

    if (
      (event.code === "ShiftLeft" || event.code === "ShiftRight") &&
      !event.repeat
    ) {
      mgr.shiftPan = true;
      mgr.syncInteraction();
      return;
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      mgr.deleteSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      mgr.selectAllFrames();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "g") {
      event.preventDefault();
      if (event.shiftKey) mgr.ungroupSelection();
      else mgr.groupSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) mgr.redo();
      else mgr.undo();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "d") {
      event.preventDefault();
      void mgr.duplicateSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "c") {
      event.preventDefault();
      void mgr.copySelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "x") {
      event.preventDefault();
      void mgr.cutSelection();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "v") {
      event.preventDefault();
      void mgr.pasteClipboard();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "0") {
      event.preventDefault();
      mgr.setZoom(1);
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "]") {
      event.preventDefault();
      mgr.bringSelectionForward();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "[") {
      event.preventDefault();
      mgr.sendSelectionBackward();
      return;
    }

    if (
      (event.metaKey || event.ctrlKey) &&
      (event.key === "=" || event.key === "+")
    ) {
      event.preventDefault();
      mgr.zoomBy(1.1);
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "-") {
      event.preventDefault();
      mgr.zoomBy(0.9);
      return;
    }

    if (event.shiftKey && event.code === "Digit1") {
      event.preventDefault();
      mgr.zoomToFit();
      return;
    }

    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const key = event.key.toLowerCase();
    if (key === "v") mgr.setTool("select");
    else if (key === "h") mgr.setTool("hand");
    else if (key === "f") mgr.setTool("frame");
    else if (key === "r") mgr.setTool("rect");
    else if (key === "o") mgr.setTool("ellipse");
    else if (key === "l") mgr.setTool(event.shiftKey ? "arrow" : "line");
    else if (key === "t") mgr.setTool("text");
    else if (key === "p") mgr.setTool("pen");
  }

export function onKeyUp(mgr: InfinityManager, event: KeyboardEvent) {
    if (event.code === "Space") {
      mgr.spacePan = false;
      mgr.syncInteraction();
      return;
    }
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      mgr.shiftPan = false;
      mgr.syncInteraction();
    }
  }
